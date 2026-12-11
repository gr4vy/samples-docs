using System;
using System.Collections.Generic;
using System.IO;
using Gr4vy;

var privateKey = File.ReadAllText("private_key.pem");

var gr4vy = new Gr4vySDK(
    id: "example",
    server: SDKConfig.Server.Sandbox,
    bearerAuthSource: Auth.WithToken(privateKey),
    merchantAccountId: "default"
);

var token = await Auth.GetEmbedTokenWithCheckoutSessionAsync(
    client: gr4vy,
    privateKey: privateKey,
    embedParams: new Dictionary<string, object>
    {
        ["amount"] = 1299,
        ["currency"] = "AUD",
    }
);

Console.WriteLine(token);
