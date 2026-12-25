import com.sun.net.httpserver.HttpServer;

import java.net.InetSocketAddress;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;

/**
 * Serve only the five public game files on this machine. No Internet access required.
 */
public final class Booth {
    private static final Map<String, String> TYPES = Map.of(
            "index.html", "text/html", "engine.js", "text/javascript", "game.js", "text/javascript",
            "style.css", "text/css", "arena.js", "text/javascript");

    private Booth() {
    }

    static HttpServer create(int port) throws java.io.IOException {
        for (String name : TYPES.keySet()) {
            if (!Files.isRegularFile(Path.of(name)))
                throw new java.io.IOException("Run from the Orbit Rush folder. Missing " + name);
        }
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", port), 0);
        server.createContext("/", exchange -> {
            try (exchange) {
                String url = exchange.getRequestURI().getPath();
                String file = url.equals("/") ? "index.html" : url.substring(1);
                if (!TYPES.containsKey(file)) {
                    exchange.sendResponseHeaders(404, -1);
                    return;
                }
                if (!"GET".equals(exchange.getRequestMethod())) {
                    exchange.sendResponseHeaders(405, -1);
                    return;
                }
                byte[] bytes = Files.readAllBytes(Path.of(file));
                exchange.getResponseHeaders().set("Content-Type", TYPES.get(file) + "; charset=utf-8");
                exchange.getResponseHeaders().set("Cache-Control", "no-store");
                exchange.sendResponseHeaders(200, bytes.length);
                exchange.getResponseBody().write(bytes);
            }
        });
        return server;
    }

    public static void main(String[] args) throws java.io.IOException {
        HttpServer server = create(8709);
        server.start();
        System.out.println("Orbit Rush is ready on http://127.0.0.1:8709/ (Ctrl+C to stop)");
    }
}

