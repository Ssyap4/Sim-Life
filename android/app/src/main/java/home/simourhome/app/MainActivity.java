package home.simourhome.app;

import android.app.Activity;
import android.app.AlertDialog;
import android.text.InputType;
import android.webkit.HttpAuthHandler;
import android.widget.EditText;
import android.os.Build;
import android.os.Bundle;
import android.graphics.Color;
import android.net.http.SslError;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.CookieManager;
import android.webkit.PermissionRequest;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.SslErrorHandler;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Collections;

public final class MainActivity extends Activity {
    private static final int GREEN = Color.rgb(32,59,51);
    private static final int GOLD = Color.rgb(232,198,139);
    private OriginPolicy origin;
    private OriginPolicy packagedOrigin() {
        if (!BuildConfig.LOCAL_PACKAGE) return new OriginPolicy(BuildConfig.HOME_ORIGIN);
        try (InputStream input = getAssets().open("home-origin.txt")) {
            byte[] data = new byte[256];
            int count = 0, n;
            while (count < data.length && (n = input.read(data, count, data.length-count)) > 0) count += n;
            if (count == 0 || count == data.length) return null;
            return OriginPolicy.fromPackagedText(new String(data, 0, count, StandardCharsets.US_ASCII));
        } catch (IOException | IllegalArgumentException ex) { return null; }
    }
    private FrameLayout root;
    private LinearLayout cover;
    private TextView message;
    private Button retry;
    private WebView web;
    private boolean failed;
    private AlertDialog accessDialog;
    private HttpAuthHandler accessChallenge;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        root = new FrameLayout(this);
        root.setBackgroundColor(GREEN);
        root.setOnApplyWindowInsetsListener((view, insets) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets cutout = insets.getInsets(WindowInsets.Type.displayCutout());
                android.graphics.Insets keyboard = insets.getInsets(WindowInsets.Type.ime());
                view.setPadding(cutout.left, cutout.top, cutout.right, Math.max(cutout.bottom, keyboard.bottom));
            } else {
                view.setPadding(0, 0, 0, insets.getSystemWindowInsetBottom());
            }
            return insets;
        });
        setContentView(root);
        createCover();
        origin = packagedOrigin();
        openHome();
    }

    private void createCover() {
        cover = new LinearLayout(this);
        cover.setOrientation(LinearLayout.VERTICAL);
        cover.setGravity(Gravity.CENTER);
        cover.setPadding(dp(24),dp(24),dp(24),dp(24));
        cover.setBackgroundColor(GREEN);
        TextView title = new TextView(this);
        title.setText("SimOurHome"); title.setTextColor(GOLD);
        title.setTextSize(34); title.setGravity(Gravity.CENTER);
        cover.addView(title);
        message = new TextView(this);
        message.setTextColor(Color.WHITE); message.setTextSize(16); message.setGravity(Gravity.CENTER);
        message.setPadding(0,dp(20),0,dp(20)); cover.addView(message);
        retry = new Button(this); retry.setText("Попробовать снова"); retry.setAllCaps(false);
        retry.setMinHeight(dp(48)); retry.setOnClickListener(v -> openHome()); cover.addView(retry);
        root.addView(cover,new FrameLayout.LayoutParams(-1,-1));
    }

    private int dp(int value) { return Math.round(value * getResources().getDisplayMetrics().density); }

    private void createWeb() {
        WebView.setWebContentsDebuggingEnabled(false);
        web = new WebView(this);
        web.setBackgroundColor(GREEN);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setSupportMultipleWindows(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setMediaPlaybackRequiresUserGesture(true);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);
        settings.setSafeBrowsingEnabled(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web,false);
        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onPermissionRequest(PermissionRequest request) { request.deny(); }
        });
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !origin.allows(request.getUrl().toString());
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return !origin.allows(url);
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                String url=request.getUrl().toString();
                if (origin.allows(url)) return null;
                // Local data/blob images are not network endpoints.
                if (!request.isForMainFrame() && ("data".equals(request.getUrl().getScheme())
                        || "blob".equals(request.getUrl().getScheme()))) return null;
                return new WebResourceResponse("text/plain","UTF-8",403,"Forbidden",
                        Collections.singletonMap("Cache-Control","no-store"),
                        new ByteArrayInputStream("Blocked origin".getBytes(StandardCharsets.UTF_8)));
            }
            @Override public void onReceivedHttpAuthRequest(WebView view,HttpAuthHandler handler,String host,String realm) {
                if (view!=web || !origin.allowsAuthHost(host) || isFinishing() || isDestroyed()) {
                    handler.cancel(); return;
                }
                requestPrivateAccess(handler);
            }
            @Override public void onPageStarted(WebView view,String url,android.graphics.Bitmap icon) {
                if (!origin.allows(url)) { view.stopLoading(); showFailure("Переход за пределы домашнего сервера заблокирован."); }
            }
            @Override public void onPageCommitVisible(WebView view,String url) {
                if (!failed && origin.allows(url)) cover.setVisibility(View.GONE);
            }
            @Override public void onReceivedError(WebView view,WebResourceRequest request,WebResourceError error) {
                if (request.isForMainFrame()) showFailure("Дом пока вне сети. Проверьте подключение к интернету.");
            }
            @Override public void onReceivedHttpError(WebView view,WebResourceRequest request,WebResourceResponse response) {
                if (request.isForMainFrame() && response.getStatusCode() >= 400) {
                    if (origin.allows(request.getUrl().toString()) && "/admission/login".equals(request.getUrl().getPath()) && (response.getStatusCode()==401||response.getStatusCode()==429))return;
                    if(response.getStatusCode()==401 && accessChallenge!=null)return;
                    showFailure(response.getStatusCode()==401 ?
                            "Для входа нужен доступ к домашнему серверу." : "Сервер пока недоступен.");
                }
            }
            @Override public void onReceivedSslError(WebView view,SslErrorHandler handler,SslError error) {
                handler.cancel();
                cancelPrivateAccess();
                showFailure("Не удалось подтвердить безопасность соединения.");
            }
            @Override public boolean onRenderProcessGone(WebView view,RenderProcessGoneDetail detail) {
                cancelPrivateAccess();
                root.removeView(view); view.destroy(); web=null;
                showFailure("Графический движок остановился. Откройте дом снова.");
                return true;
            }
        });
        root.addView(web,0,new FrameLayout.LayoutParams(-1,-1));
    }

    // Staging Basic Auth: credentials stay in the WebView's active HTTP auth
    // session; the app never writes them to preferences or a JS bridge.
    private void requestPrivateAccess(HttpAuthHandler handler) {
        if (accessChallenge!=null) {
            // No stacked dialogs or blind credential reuse for parallel requests.
            handler.cancel();return;
        }
        accessChallenge=handler;
        LinearLayout fields=new LinearLayout(this);
        fields.setOrientation(LinearLayout.VERTICAL);
        fields.setPadding(dp(24),dp(8),dp(24),0);
        EditText login=new EditText(this);
        login.setSingleLine(true);login.setHint("Имя пользователя");
        login.setInputType(InputType.TYPE_CLASS_TEXT|InputType.TYPE_TEXT_VARIATION_NORMAL);
        EditText secret=new EditText(this);
        secret.setSingleLine(true);secret.setHint("Пароль доступа к дому");
        secret.setInputType(InputType.TYPE_CLASS_TEXT|InputType.TYPE_TEXT_VARIATION_PASSWORD);
        if(Build.VERSION.SDK_INT>=26){
            login.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO);
            secret.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO);
        }
        fields.addView(login);fields.addView(secret);
        accessDialog=new AlertDialog.Builder(this).setTitle("Закрытый семейный сервер")
                .setMessage("Введите данные доступа к серверу. Код персонажа — на следующем экране.")
                .setView(fields).setPositiveButton("Войти",null)
                .setNegativeButton("Отмена",(dialog,which)->{
                    cancelPrivateAccess();showFailure("Вход в дом отменён.");
                }).create();
        accessDialog.setOnCancelListener(dialog->{
            cancelPrivateAccess();showFailure("Вход в дом отменён.");
        });
        accessDialog.show();
        accessDialog.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener(v->{
            String user=login.getText().toString().trim();
            String password=secret.getText().toString();
            if(user.isEmpty()||password.isEmpty()){secret.setError("Введите данные доступа");return;}
            HttpAuthHandler pending=accessChallenge;
            accessChallenge=null;AlertDialog dialog=accessDialog;accessDialog=null;
            secret.setText("");login.setText("");dialog.dismiss();
            failed=false;
            if(pending!=null)pending.proceed(user,password);
        });
    }

    private void cancelPrivateAccess() {
        HttpAuthHandler pending=accessChallenge;accessChallenge=null;
        AlertDialog dialog=accessDialog;accessDialog=null;
        if(pending!=null)pending.cancel();
        if(dialog!=null)dialog.dismiss();
    }

    private void openHome() {
        cancelPrivateAccess();
        if (origin == null) { showFailure("\u0410\u0434\u0440\u0435\u0441 \u0434\u043e\u043c\u0430 \u043d\u0435 \u043d\u0430\u0441\u0442\u0440\u043e\u0435\u043d."); return; }
        if (web == null) createWeb();
        failed=false;
        message.setText(origin.root().endsWith(".invalid/") ?
                "Тестовая оболочка. Адрес домашнего сервера ещё не настроен." : "Открываем ваш мир…");
        retry.setVisibility(View.GONE); cover.setVisibility(View.VISIBLE);
        if (origin.root().endsWith(".invalid/")) {
            showFailure("Тестовая оболочка. Адрес домашнего сервера ещё не настроен.");
            return;
        }
        web.loadUrl(origin.root());
    }

    private void showFailure(String text) {
        failed=true; message.setText(text); retry.setVisibility(View.VISIBLE); cover.setVisibility(View.VISIBLE);
    }

    @Override public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (!focus) return;
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c=getWindow().getInsetsController();
            if(c!=null){c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                c.hide(WindowInsets.Type.systemBars());}
        } else {
            getWindow().getDecorView().setSystemUiVisibility(
                    View.SYSTEM_UI_FLAG_FULLSCREEN|View.SYSTEM_UI_FLAG_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
        }
    }
    @Override protected void onPause() {
        if(web!=null)web.onPause();
        CookieManager.getInstance().flush();
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume(); if(web!=null)web.onResume();
    }
    @Override protected void onDestroy() {
        cancelPrivateAccess();
        if(web!=null){root.removeView(web);web.destroy();web=null;}
        super.onDestroy();
    }
}
