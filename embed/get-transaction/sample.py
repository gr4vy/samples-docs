import sys

from gr4vy import Gr4vy, auth

private_key = open("private_key.pem").read()

gr4vy = Gr4vy(
    id="example",
    server="sandbox",
    merchant_account_id="default",
    bearer_auth=auth.with_token(private_key),
)

transaction_id = sys.argv[1]

# docs:start
transaction = gr4vy.transactions.get(transaction_id=transaction_id)
print(transaction.status)
# docs:end
