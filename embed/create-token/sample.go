package main

import (
	"context"
	"fmt"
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

	token, err := gr4vy.GetEmbedTokenWithCheckoutSession(
		ctx, client, privateKey,
		map[string]interface{}{
			"amount":   1299,
			"currency": "AUD",
		},
		nil, nil,
	)
	if err != nil {
		log.Fatal(err)
	}

	fmt.Println(token)
}
