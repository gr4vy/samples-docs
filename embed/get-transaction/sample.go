package main

import (
	"context"
	"log"
	"os"

	gr4vy "github.com/gr4vy/gr4vy-go"
)

func main() {
	ctx := context.Background()

	key, err := os.ReadFile("private_key.pem")
	if err != nil {
		log.Fatal(err)
	}
	privateKey := string(key)

	client := gr4vy.New(
		gr4vy.WithID("example"),
		gr4vy.WithServer(gr4vy.ServerSandbox),
		gr4vy.WithSecuritySource(gr4vy.WithToken(privateKey, nil, 3600)),
		gr4vy.WithMerchantAccountID("default"),
	)

	transactionID := os.Args[1]

	// docs:start
	transaction, err := client.Transactions.Get(ctx, transactionID, nil)
	if err != nil {
		log.Fatal(err)
	}
	log.Println(transaction.Status)
	// docs:end
}
