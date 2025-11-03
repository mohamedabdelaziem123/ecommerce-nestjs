import { EmailTemplate } from "src/common/enums";


export const emailTemplate = ({
  title,
  otp,
}:EmailTemplate): string => {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>${title}</title>
    <style>
      body {
        background-color: #f4f4f4;
        margin: 0;
        font-family: Arial, sans-serif;
      }
      .container {
        max-width: 600px;
        margin: 40px auto;
        background-color: #ffffff;
        border: 1px solid #ddd;
        border-radius: 10px;
        overflow: hidden;
      }
      .header {
        background-color: #630e2b;
        padding: 30px;
        text-align: center;
      }
      .header img {
        width: 50px;
        height: 50px;
      }
      .header h1 {
        color: #ffffff;
        margin: 20px 0 0;
        font-size: 24px;
      }
      .body {
        padding: 30px;
        text-align: center;
      }
      .body h2 {
        color: #630e2b;
        font-size: 22px;
        margin-bottom: 20px;
      }
      .body p {
        font-size: 16px;
        color: #555;
        margin-bottom: 30px;
      }
      .otp-btn {
        display: inline-block;
        background-color: #630e2b;
        color: #fff;
        padding: 12px 30px;
        border-radius: 5px;
        text-decoration: none;
        font-weight: bold;
      }
      .footer {
        background-color: #f4f4f4;
        text-align: center;
        padding: 20px;
      }
      .footer h3 {
        color: #000;
        margin-bottom: 10px;
      }
      .social-icons a {
        margin: 0 10px;
        display: inline-block;
      }
      .social-icons img {
        width: 40px;
        height: 40px;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <img src="https://res.cloudinary.com/ddajommsw/image/upload/v1670703716/Screenshot_1100_yne3vo.png" alt="Logo" />
        <h1>${title}</h1>
      </div>
      <div class="body">
        <h2>We received a request to verify your email</h2>
        <p>Please click the button below to verify your email address using the code:</p>
        <a href="${process.env.link}" class="otp-btn">${otp}</a>
      </div>
      <div class="footer">
        <h3>Stay in touch</h3>
        <div class="social-icons">
          <a href="${process.env.facebookLink}">
            <img src="https://res.cloudinary.com/ddajommsw/image/upload/v1670703402/Group35062_erj5dx.png" alt="Facebook" />
          </a>
          <a href="${process.env.instagramLink}">
            <img src="https://res.cloudinary.com/ddajommsw/image/upload/v1670703402/Group35063_zottpo.png" alt="Instagram" />
          </a>
          <a href="${process.env.twitterLink}">
            <img src="https://res.cloudinary.com/ddajommsw/image/upload/v1670703402/Group_35064_i8qtfd.png" alt="Twitter" />
          </a>
        </div>
      </div>
    </div>
  </body>
</html>`;;
};
