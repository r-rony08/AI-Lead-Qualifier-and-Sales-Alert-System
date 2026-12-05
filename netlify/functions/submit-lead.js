exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      body: JSON.stringify({ status: "error", message: "Method not allowed" }),
    };
  }

  const secret = process.env.AUTOMATION_SECRET;
  const webhookUrl = process.env.N8N_WEBHOOK_URL;

  // কোন ভ্যারিয়েবল মিসিং সেটা দেখাবে
  if (!secret || !webhookUrl) {
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: "error",
        message: "Server configuration error",
        missing: {
          AUTOMATION_SECRET: !secret,
          N8N_WEBHOOK_URL: !webhookUrl,
        },
      }),
    };
  }

  try {
    const body = JSON.parse(event.body || "{}");

    if (body.website) {
      return {
        statusCode: 200,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "received",
          message: "Thank you. Your request has been received.",
        }),
      };
    }

    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-automation-secret": secret,
      },
      body: JSON.stringify(body),
    });

    const data = await response.json().catch(() => ({}));

    return {
      statusCode: response.status,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
      body: JSON.stringify(data),
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: "error",
        message: "Function error: " + error.message,
      }),
    };
  }
};