import com.sun.net.httpserver.HttpServer;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Arrays;

public final class BoothCheck {
    private BoothCheck() {
    }

    public static void main(String[] args) throws Exception {
        HttpServer server = Booth.create(0);
        server.start();
        try {
            HttpClient http = HttpClient.newHttpClient();
            String root = "http://127.0.0.1:" + server.getAddress().getPort() + "/";
            for (String path : new String[]{"", "index.html", "engine.js", "game.js", "arena.js", "style.css", "Booth.java", ".git/config", "%2e%2e/LICENSE", "missing"}) {
                var request = HttpRequest.newBuilder(URI.create(root + path)).build();
                var response = http.send(request, HttpResponse.BodyHandlers.ofByteArray());
                String file = path.isEmpty() ? "index.html" : path;
                if (file.endsWith(".js") || file.endsWith(".css") || file.endsWith(".html")) {
                    if (response.statusCode() != 200 || !Arrays.equals(response.body(), Files.readAllBytes(Path.of(file))))
                        throw new AssertionError(file);
                } else if (response.statusCode() != 404) throw new AssertionError(path);
            }
            var post = HttpRequest.newBuilder(URI.create(root)).POST(HttpRequest.BodyPublishers.noBody()).build();
            if (http.send(post, HttpResponse.BodyHandlers.discarding()).statusCode() != 405)
                throw new AssertionError("POST");
            System.out.println("PASS: local game assets, server scope and request methods");
        } finally {
            server.stop(0);
        }
    }
}
