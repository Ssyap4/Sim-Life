package home.simourhome.app;

import org.junit.Test;
import static org.junit.Assert.*;

public class OriginPolicyTest {
    @Test public void packagedOriginMustBeFixedAndReal() {
        OriginPolicy policy=OriginPolicy.fromPackagedText("https://home.example/");
        assertTrue(policy.allows("https://home.example/sync"));
        assertFalse(policy.allows("https://other.example/"));
        for (String value : new String[]{null,"","https://simourhome.invalid/","https://home.example./","https://home.example/\n","https://home.example/path","http://home.example/","https://user@home.example/","https://home.example:99999/"}) {
            try { OriginPolicy.fromPackagedText(value); fail(String.valueOf(value)); }
            catch (IllegalArgumentException expected) {}
        }
    }
    @Test public void acceptsOnlyExactHttpsOrigin() {
        OriginPolicy policy = new OriginPolicy("https://home.example/");
        for (String url : new String[]{"https://home.example/","https://HOME.EXAMPLE:443/assets/game.js",
                "https://home.example/sync?x=1"}) assertTrue(url,policy.allows(url));
        for (String url : new String[]{"http://home.example/","https://home.example.evil.test/",
                "https://evil.test/?home.example","https://home.example@evil.test/",
                "https://evil@home.example/","https://home.example:444/",
                "file:///data/local/tmp/test","content://other/","javascript:alert(1)",
                "intent://home.example/","https://home.example\\@evil.test/",
                "//home.example/","https://home.example./","https://home.example:99999/"})
            assertFalse(url,policy.allows(url));
        assertFalse(policy.allows(null));
    }
    @Test public void customPortMustMatch() {
        OriginPolicy policy=new OriginPolicy("https://home.example:8443/");
        assertTrue(policy.allows("https://home.example:8443/path"));
        assertFalse(policy.allows("https://home.example/"));
    }
    @Test public void httpAuthChallengeMustBelongToConfiguredHost() {
        OriginPolicy policy=new OriginPolicy("https://home.example:8443/");
        assertTrue(policy.allowsAuthHost("home.example"));
        assertTrue(policy.allowsAuthHost("HOME.EXAMPLE:8443"));
        for(String host:new String[]{"home.example:443","home.example.evil.test","evil@home.example",
                "https://home.example:8443/","home.example.","evil.test",""})
            assertFalse(host,policy.allowsAuthHost(host));
        assertFalse(policy.allowsAuthHost(null));
    }
    @Test public void rejectUnsafeConfiguration() {
        for(String url:new String[]{"http://home.example/","https://user@home.example/",
                "https://home.example/path","https://home.example/?x=1","https://home.example/#fragment",
                "https://home.example:0/","https://home.example:65536/"}) {
            try { new OriginPolicy(url); fail(url); }
            catch(IllegalArgumentException expected) {}
        }
    }
}
