from gr4vy import Gr4vy, auth

private_key = open("private_key.pem").read()

gr4vy = Gr4vy(
    id="example",
    server="sandbox",
    merchant_account_id="default",
    bearer_auth=auth.with_token(private_key),
)

checkout_session = gr4vy.checkout_sessions.create()

print(checkout_session.id)
