const twilio = require('twilio');

// On récupère les clés depuis le fichier .env
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioNumber = process.env.TWILIO_WHATSAPP_NUMBER;

// On initialise le client Twilio
const client = twilio(accountSid, authToken);

const envoyerMessageLivraison = async (numeroClient, nomClient) => {
    try {
        const message = await client.messages.create({
            from: twilioNumber,
            to: `whatsapp:${numeroClient}`, // Le numéro du client doit être au format international (ex: +242...)
            body: `Bonjour ${nomClient}, votre colis LivrExpress est en cours de livraison. Merci de votre confiance !`
        });
        console.log("✅ Message WhatsApp envoyé ! SID:", message.sid);
        return message;
    } catch (error) {
        console.error("❌ Erreur lors de l'envoi du message Twilio :", error.message);
    }
};

module.exports = { envoyerMessageLivraison };