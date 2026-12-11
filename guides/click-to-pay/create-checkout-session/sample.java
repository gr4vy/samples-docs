import com.gr4vy.sdk.BearerSecuritySource;
import com.gr4vy.sdk.Gr4vy;
import com.gr4vy.sdk.Gr4vy.AvailableServers;
import com.gr4vy.sdk.models.components.CheckoutSession;
import java.nio.file.Files;
import java.nio.file.Path;

public class Application {
    public static void main(String[] args) throws Exception {
        String privateKey = Files.readString(Path.of("private_key.pem"));

        Gr4vy gr4vy = Gr4vy.builder()
            .id("example")
            .server(AvailableServers.SANDBOX)
            .securitySource(new BearerSecuritySource.Builder(privateKey).build())
            .merchantAccountId("default")
            .build();

        CheckoutSession checkoutSession = gr4vy.checkoutSessions().create()
            .call()
            .checkoutSession()
            .orElseThrow();

        System.out.println(checkoutSession.id());
    }
}
