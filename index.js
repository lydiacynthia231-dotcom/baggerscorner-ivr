import express from "express";
import bodyParser from "body-parser";

const app = express();
app.use(bodyParser.json());

const BUSINESS_START = 10; // 10 AM Central
const BUSINESS_END = 15;   // 3 PM Central
const FORWARD_NUMBER = "+13146206324";
const AUDIO_OPEN = "https://other-emerald-jbpmpbt7sx.edgeone.app/BC%20Phone%20Menu%20-%20Open.mp3";
const AUDIO_CLOSED = "https://intense-aquamarine-xuxifk8yuq.edgeone.app/BC%20Phone%20Menu%20-%20Off%20Hours.mp3";

function isOpen() {
  const now = new Date();
  const utcHour = now.getUTCHours();
  const centralHour = (utcHour - 5 + 24) % 24;
  return centralHour >= BUSINESS_START && centralHour < BUSINESS_END;
}

app.post("/telnyx-handler", (req, res) => {
  const open = isOpen();
  let response;

  if (!open) {
    response = {
      instructions: [
        { play: { audio_url: AUDIO_CLOSED } },
        { hangup: {} }
      ]
    };
  } else {
    response = {
      instructions: [
        { play: { audio_url: AUDIO_OPEN } },
        {
          gather: {
            input: ["dtmf"],
            num_digits: 1,
            action: "/menu-choice"
          }
        }
      ]
    };
  }

  res.json(response);
});

app.post("/menu-choice", (req, res) => {
  res.json({
    instructions: [
      { dial: { phone_number: FORWARD_NUMBER } }
    ]
  });
});

app.get("/", (req, res) => res.send("Bagger's Corner IVR Webhook Running"));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ Running on port ${PORT}`));
