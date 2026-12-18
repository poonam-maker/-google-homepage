<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

// ── SMTP Configuration (Bluehost) ────────────────────────────────────────────
$SMTP_HOST      = "mail.petplanet.ca";
$SMTP_PORT      = 587;
$SMTP_USER      = "noreply@daycare.petplanet.ca";
$SMTP_PASS      = "YOUR_EMAIL_PASSWORD_HERE";
$SMTP_FROM      = "noreply@daycare.petplanet.ca";
$SMTP_FROM_NAME = "Pet Planet Brunette";
$STORE_EMAIL    = "brunette@coquitlam.petplanet.ca";

// ── PHPMailer ─────────────────────────────────────────────────────────────────
if (!file_exists(__DIR__ . "/phpmailer/PHPMailer.php")) {
    http_response_code(500);
    echo json_encode(["error" => "PHPMailer not installed"]);
    exit;
}
require __DIR__ . "/phpmailer/PHPMailer.php";
require __DIR__ . "/phpmailer/SMTP.php";
require __DIR__ . "/phpmailer/Exception.php";
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

// ── Parse request ─────────────────────────────────────────────────────────────
$data  = json_decode(file_get_contents("php://input"), true);
$email = is_array($data) ? trim((string)($data["email"] ?? "")) : "";
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(["error" => "Missing or invalid email"]);
    exit;
}

function oneLine($s) {
    return trim(str_replace(["\r", "\n"], " ", (string)$s));
}

$fullName   = oneLine($data["parent_name"] ?? $data["name"] ?? "");
$firstName  = $fullName !== "" ? explode(" ", $fullName)[0] : "there";
$isGrooming = ($data["form_type"] ?? "") === "grooming_request";

// ── Build email bodies ────────────────────────────────────────────────────────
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
    if ($notes !== "") $storeBody .= "\nSPECIAL NOTES\n" . $notes . "\n";
    $storeBody .= "\n" . str_repeat("-", 40) . "\nReply to: {$email}\n";

    $confirmSubject = "We received your grooming request — Pet Planet Brunette";
    $confirmBody  = "Hi {$firstName},\n\n";
    $confirmBody .= "Thanks for reaching out! We've received your grooming appointment request and will be in touch shortly to confirm.\n\n";
    $confirmBody .= "HERE'S WHAT WE RECEIVED:\n";
    $confirmBody .= str_repeat("-", 32) . "\n";
    $confirmBody .= "Dog:      " . oneLine($data["dog_name"] ?? "—") . " (" . oneLine($data["dog_size"] ?? "—") . ")\n";
    $confirmBody .= "Service:  " . oneLine($data["service"] ?? "—") . "\n";
    $confirmBody .= "Date:     " . oneLine($data["preferred_date"] ?? "—") . "\n";
    $confirmBody .= "Time:     " . oneLine($data["preferred_time"] ?? "—") . "\n";
    if ($notes !== "") $confirmBody .= "Notes:    " . $notes . "\n";
    $confirmBody .= str_repeat("-", 32) . "\n\n";
    $confirmBody .= "If anything looks incorrect, reply to this email or call us at (778) 397-1364.\n\n";
    $confirmBody .= "We look forward to seeing " . oneLine($data["dog_name"] ?? "your pup") . "!\n\n";
} else {
    $storeSubject = "New Website Enquiry — Pet Planet Brunette";
    $lines = [];
    foreach ($data as $key => $value) {
        if (!is_scalar($value) || trim((string)$value) === "") continue;
        $lines[] = oneLine($key) . ": " . trim((string)$value);
    }
    $storeBody = implode("\n", $lines);
    $confirmSubject = "We received your message — Pet Planet Brunette";
    $confirmBody  = "Hi {$firstName},\n\nThanks for contacting Pet Planet Brunette. We'll get back to you soon. If it's urgent, call (778) 397-1364.\n\n";
}
$confirmBody .= "Pet Planet Brunette Grooming & Spa\n822 Brunette Ave, Coquitlam, BC V3K 1C4\n(778) 397-1364\n";

// ── Send helper ───────────────────────────────────────────────────────────────
function sendMail($host, $port, $user, $pass, $from, $fromName, $to, $replyTo, $subject, $body) {
    global $SMTP_HOST, $SMTP_PORT, $SMTP_USER, $SMTP_PASS, $SMTP_FROM, $SMTP_FROM_NAME;
    $mail = new PHPMailer(true);
    try {
        $mail->isSMTP();
        $mail->Host       = $host;
        $mail->SMTPAuth   = true;
        $mail->Username   = $user;
        $mail->Password   = $pass;
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
        $mail->Port       = $port;
        $mail->setFrom($from, $fromName);
        $mail->addAddress($to);
        $mail->addReplyTo($replyTo);
        $mail->Subject = $subject;
        $mail->Body    = $body;
        $mail->isHTML(false);
        $mail->send();
        return true;
    } catch (Exception $e) {
        error_log("PHPMailer: " . $mail->ErrorInfo);
        return false;
    }
}

$sent = sendMail($SMTP_HOST, $SMTP_PORT, $SMTP_USER, $SMTP_PASS,
                 $SMTP_FROM, $SMTP_FROM_NAME,
                 $STORE_EMAIL, $email, $storeSubject, $storeBody);

sendMail($SMTP_HOST, $SMTP_PORT, $SMTP_USER, $SMTP_PASS,
         $SMTP_FROM, $SMTP_FROM_NAME,
         $email, $STORE_EMAIL, $confirmSubject, $confirmBody);

http_response_code($sent ? 200 : 500);
echo json_encode(["ok" => $sent]);
