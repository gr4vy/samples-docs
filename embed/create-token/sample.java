import com.gr4vy.sdk.Auth;
import com.gr4vy.sdk.BearerSecuritySource;
import com.gr4vy.sdk.Gr4vy;
import com.gr4vy.sdk.Gr4vy.AvailableServers;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.HashMap;
import java.util.Map;

public class Application {
    public static void main(String[] args) throws Exception {
        String privateKey = Files.readString(Path.of("private_key.pem"));

        Gr4vy gr4vy = Gr4vy.builder()
            .id("example")
            .server(AvailableServers.SANDBOX)
            .securitySource(new BearerSecuritySource.Builder(privateKey).build())
            .merchantAccountId("default")
            .build();

        Map<String, Object> embedParams = new HashMap<>();
        embedParams.put("amount", 1299);
        embedParams.put("currency", "AUD");

        String token = Auth.getEmbedTokenWithCheckoutSession(gr4vy, privateKey, embedParams);

        System.out.println(token);
    }
}
