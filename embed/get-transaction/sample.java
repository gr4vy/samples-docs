import com.gr4vy.sdk.BearerSecuritySource;
import com.gr4vy.sdk.Gr4vy;
import com.gr4vy.sdk.Gr4vy.AvailableServers;
// docs:start
import com.gr4vy.sdk.models.operations.GetTransactionResponse;
// docs:end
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

        String transactionId = args[0];

        // docs:start
        GetTransactionResponse res = gr4vy.transactions().get()
            .transactionId(transactionId)
            .call();

        res.transaction().ifPresent(transaction -> System.out.println(transaction.status()));
        // docs:end
    }
}
