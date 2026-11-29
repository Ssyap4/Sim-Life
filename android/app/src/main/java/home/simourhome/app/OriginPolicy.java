package home.simourhome.app;

import java.net.URI;

/** Exact HTTPS origin comparison. No suffix match, credentials or arbitrary URL input. */
final class OriginPolicy {
    private final URI root;

    OriginPolicy(String configured) {
        URI uri = parse(configured);
        if (!validHttps(uri) || !"/".equals(uri.getRawPath()) ||
                uri.getRawQuery() != null || uri.getRawFragment() != null) {
            throw new IllegalArgumentException("Expected a fixed HTTPS origin");
        }
        root = uri;
    }

    static OriginPolicy fromPackagedText(String value) {
        if (value == null || !value.matches("https://[a-z0-9][a-z0-9.-]*(?::[0-9]{1,5})?/")) throw new IllegalArgumentException("Invalid packaged origin");
        OriginPolicy result = new OriginPolicy(value);
        if (result.root.getHost().endsWith(".invalid") || result.root.getHost().endsWith(".")) throw new IllegalArgumentException("Placeholder origin");
        return result;
    }

    String root() { return root.toASCIIString(); }

    boolean allows(String target) {
        URI uri = parse(target);
        return validHttps(uri) && root.getHost().equalsIgnoreCase(uri.getHost())
                && effectivePort(root) == effectivePort(uri);
    }

    // Android supplies a host (sometimes host:port), not a full URL.
    // Reject a foreign challenge even if it is presented by a subresource.
    boolean allowsAuthHost(String host) {
        if(host==null)return false;
        return root.getHost().equalsIgnoreCase(host) ||
                root.getRawAuthority().equalsIgnoreCase(host) ||
                (root.getHost()+":"+effectivePort(root)).equalsIgnoreCase(host);
    }

    private static URI parse(String value) {
        try { return value == null ? null : URI.create(value); }
        catch (IllegalArgumentException ex) { return null; }
    }

    private static boolean validHttps(URI uri) {
        return uri != null && "https".equalsIgnoreCase(uri.getScheme())
                && uri.getHost() != null && uri.getRawUserInfo() == null
                && (uri.getPort() == -1 || (uri.getPort() > 0 && uri.getPort() <= 65535));
    }

    private static int effectivePort(URI uri) { return uri.getPort() == -1 ? 443 : uri.getPort(); }
}
