<?php

require 'vendor/autoload.php';

use Gr4vy;
use Gr4vy\Auth;

$privateKey = file_get_contents('private_key.pem');

$gr4vy = Gr4vy\SDK::builder()
    ->setId('example')
    ->setServer('sandbox')
    ->setSecuritySource(Auth::withToken($privateKey))
    ->setMerchantAccountId('default')
    ->build();

$token = Auth::getEmbedTokenWithCheckoutSession(
    client: $gr4vy,
    privateKey: $privateKey,
    embedParams: [
        'amount' => 1299,
        'currency' => 'AUD',
    ],
);

echo $token . PHP_EOL;
