// Sends a booking alert SMS via Twilio. Invoked by the notify_new_booking
// database trigger through pg_net; protected by a shared secret header.

Deno.serve(async (req) => {
  try {
    if (req.method !== "POST") {
      return new Response("Method not allowed", { status: 405 });
    }

    const secret = Deno.env.get("SMS_FUNCTION_SECRET");
    if (secret && req.headers.get("x-sms-secret") !== secret) {
      return new Response("Unauthorized", { status: 401 });
    }

    const { reference, customer_name, customer_phone, car_name, pickup_date, return_date, total } =
      await req.json();

    const sid = Deno.env.get("TWILIO_SID")!;
    const token = Deno.env.get("TWILIO_AUTH_TOKEN")!;
    const from = Deno.env.get("TWILIO_FROM")!;
    const to = Deno.env.get("TWILIO_TO")!;

    const body = `New booking ${reference} - ${customer_name} (${customer_phone}), ${car_name ?? "-"}, ${pickup_date} to ${return_date}, $${total}`;

    const res = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`,
      {
        method: "POST",
        headers: {
          Authorization: "Basic " + btoa(`${sid}:${token}`),
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({ To: to, From: from, Body: body }),
      },
    );

    const text = await res.text();
    return new Response(text, { status: res.status });
  } catch (err) {
    return new Response(String(err), { status: 500 });
  }
});
