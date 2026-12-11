from gr4vy import Gr4vy, auth

private_key = open("private_key.pem").read()

gr4vy = Gr4vy(
    id="example",
    server="sandbox",
    merchant_account_id="default",
    bearer_auth=auth.with_token(private_key),
)

token = auth.get_embed_token_with_checkout_session(
    gr4vy,
    private_key,
    embed_params={
        "amount": 1299,
        "currency": "AUD",
    },
)

print(token)
