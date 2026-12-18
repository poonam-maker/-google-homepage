<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

$STORE_EMAIL = "brunette@coquitlam.petplanet.ca";
$MAIL_FROM   = "noreply@daycare.petplanet.ca";

$data = json_decode(file_get_contents("php://input"), true);
$email = is_array($data) ? trim((string)($data["email"] ?? "")) : "";
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
  http_response_code(400);
  echo json_encode(["error" => "Missing or invalid email"]);
  exit;
}

function oneLine($s) {
  return trim(str_replace(["\r", "\n"], " ", (string)$s));
}

$fullName  = oneLine($data["parent_name"] ?? $data["name"] ?? "");
$firstName = $fullName !== "" ? explode(" ", $fullName)[0] : "there";
$isGrooming = ($data["form_type"] ?? "") === "grooming_request";

// ── Store notification email ──────────────────────────────────────────────
if ($isGrooming) {
  $storeSubject = "New Grooming Request — " . oneLine($data["dog_name"] ?? "Unknown Dog");
  $storeBody  = "NEW GROOMING BOOKING REQUEST\n";
  $storeBody .= str_repeat("=", 40) . "\n\n";
  $storeBody .= "OWNER DETAILS\n";
  $storeBody .= "Name:   " . $fullName . "\n";
  $storeBody .= "Email:  " . $email . "\n";
  $storeBody .= "Phone:  " . oneLine($data["phone"] ?? "—") . "\n\n";
  $storeBody .= "DOG DETAILS\n";
  $storeBody .= "Name:   " . oneLine($data["dog_name"] ?? "—") . "\n";
  $storeBody .= "Breed:  " . oneLine($data["breed"] ?? "—") . "\n";
  $storeBody .= "Size:   " . oneLine($data["dog_size"] ?? "—") . "\n\n";
  $storeBody .= "APPOINTMENT REQUEST\n";
  $storeBody .= "Service:  " . oneLine($data["service"] ?? "—") . "\n";
  $storeBody .= "Date:     " . oneLine($data["preferred_date"] ?? "—") . "\n";
  $storeBody .= "Time:     " . oneLine($data["preferred_time"] ?? "—") . "\n";
  $notes = trim($data["notes"] ?? "");
  if ($notes !== "") {
    $storeBody .= "\nSPECIAL NOTES\n" . $notes . "\n";
  }
  $storeBody .= "\n" . str_repeat("-", 40) . "\n";
  $storeBody .= "Reply-To: {$email}\n";
  $storeBody .= "Sent from: groomingbook.petplanetbrunette.ca\n";
} else {
  $storeSubject = "New Website Enquiry — Pet Planet Brunette";
  $lines = [];
  foreach ($data as $key => $value) {
    if (!is_scalar($value) || trim((string)$value) === "") continue;
    $lines[] = oneLine($key) . ": " . trim((string)$value);
  }
  $storeBody = implode("\n", $lines);
}

$headers = "From: Pet Planet Brunette Website <{$MAIL_FROM}>\r\n"
         . "Reply-To: {$email}\r\n"
         . "Content-Type: text/plain; charset=UTF-8\r\n";

$sent = mail($STORE_EMAIL, $storeSubject, $storeBody, $headers, "-f" . $MAIL_FROM);

// ── Customer confirmation email ───────────────────────────────────────────
if ($isGrooming) {
  $confirmSubject = "We received your grooming request — Pet Planet Brunette";
  $confirmBody  = "Hi {$firstName},\n\n";
  $confirmBody .= "Thanks for reaching out! We've received your grooming appointment request and will be in touch shortly to confirm your booking.\n\n";
  $confirmBody .= "HERE'S WHAT WE RECEIVED:\n";
  $confirmBody .= str_repeat("-", 32) . "\n";
  $confirmBody .= "Dog:      " . oneLine($data["dog_name"] ?? "—") . " (" . oneLine($data["dog_size"] ?? "—") . ")\n";
  $confirmBody .= "Service:  " . oneLine($data["service"] ?? "—") . "\n";
  $confirmBody .= "Date:     " . oneLine($data["preferred_date"] ?? "—") . "\n";
  $confirmBody .= "Time:     " . oneLine($data["preferred_time"] ?? "—") . "\n";
  $notes2 = trim($data["notes"] ?? "");
  if ($notes2 !== "") $confirmBody .= "Notes:    " . $notes2 . "\n";
  $confirmBody .= str_repeat("-", 32) . "\n\n";
  $confirmBody .= "If anything looks incorrect or you'd like to make a change, just reply to this email or call us at (778) 397-1364.\n\n";
  $confirmBody .= "We look forward to seeing " . oneLine($data["dog_name"] ?? "your pup") . "!\n\n";
} else {
  $confirmSubject = "We received your message — Pet Planet Brunette";
  $confirmBody  = "Hi {$firstName},\n\n"
    . "Thanks for contacting Pet Planet Brunette. We've received your message and will get back to you soon. "
    . "If it's urgent, you can reach us at (778) 397-1364.\n\n";
}
$confirmBody .= "Pet Planet Brunette Grooming & Spa\n822 Brunette Ave, Coquitlam, BC V3K 1C4\n(778) 397-1364\n";

$confirmHeaders = "From: Pet Planet Brunette <{$MAIL_FROM}>\r\n"
                . "Reply-To: {$STORE_EMAIL}\r\n"
                . "Content-Type: text/plain; charset=UTF-8\r\n";
mail($email, $confirmSubject, $confirmBody, $confirmHeaders, "-f" . $MAIL_FROM);

http_response_code($sent ? 200 : 500);
echo json_encode(["ok" => $sent]);
