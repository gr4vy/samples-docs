using System;
using System.IO;
using Gr4vy;

var privateKey = File.ReadAllText("private_key.pem");

var gr4vy = new Gr4vySDK(
    id: "example",
    server: SDKConfig.Server.Sandbox,
    bearerAuthSource: Auth.WithToken(privateKey),
    merchantAccountId: "default"
);

var checkoutSession = await gr4vy.CheckoutSessions.CreateAsync();

Console.WriteLine(checkoutSession.Id);
