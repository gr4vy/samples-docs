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

var transactionId = args[0];

// docs:start
var transaction = await gr4vy.Transactions.GetAsync(transactionId: transactionId);
Console.WriteLine(transaction.Status);
// docs:end
