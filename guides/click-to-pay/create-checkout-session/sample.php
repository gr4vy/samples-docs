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

$checkoutSession = $gr4vy->checkoutSessions->create()->checkoutSession;

echo $checkoutSession->id . PHP_EOL;
