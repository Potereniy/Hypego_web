import nodemailer from 'nodemailer';
import { sql } from './db';

export function appUrl(path: string) {
  const base = process.env.APP_URL;
  if (!base) throw new Error('APP_URL не настроен');
  return new URL(path, base.endsWith('/') ? base : base + '/').toString();
}

// Новогодний режим писем: берём переключатель с сайта (site_settings.newyear), а если его нет — по датам (1 дек – 15 янв).
async function isNewYear(): Promise<boolean> {
  try {
    const db = sql();
    const r = await db`SELECT value FROM site_settings WHERE key='newyear' LIMIT 1`;
    if (r[0]) return r[0].value === '1';
  } catch {}
  const d = new Date(), m = d.getMonth() + 1, day = d.getDate();
  return m === 12 || (m === 1 && day <= 15);
}

const BTN = 'display:inline-block;margin:6px 0;padding:14px 26px;border-radius:12px;background-color:#ff7a00;background-image:linear-gradient(110deg,#ff7a00,#ffad42);color:#1b1109;font-weight:800;font-size:15px;text-decoration:none;line-height:1.3;';
const CODE = 'display:inline-block;padding:12px 20px;border:1px solid #ff7a0066;border-radius:12px;background-color:#241810;color:#ffb25a;font-size:28px;letter-spacing:6px;margin:6px 0;';

function garland(): string {
  const c = ['#ff4d4d', '#ffb02e', '#3ddc84', '#ff7a00', '#4da3ff', '#ffd84d'];
  const dots = Array.from({ length: 17 }, (_, i) =>
    `<td align="center" style="padding:0 5px;"><div style="width:9px;height:12px;border-radius:50% 50% 50% 50%/60% 60% 40% 40%;background-color:${c[i % c.length]};"></div></td>`
  ).join('');
  return `<table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center" style="margin:0 auto;"><tr>${dots}</tr></table>`;
}

function emailLayout(content: string, subject: string, ny: boolean) {
  const safeSubject = subject
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  // Инлайн-стили: почтовые клиенты (в т.ч. приложение Gmail) вырезают <style>, поэтому оформляем теги прямо здесь.
  const body = content
    .replace(/<a\s/gi, `<a style="${BTN}" `)
    .replace(/<h2(\s|>)/gi, `<h2 style="${CODE}"$1`)
    .replace(/<p(\s|>)/gi, '<p style="margin:0 0 16px;"$1');

  let mascot = '';
  if (ny) {
    try {
      mascot = `<tr><td align="center" style="padding:6px 0 0;"><img src="${appUrl('/mail/hypego-ny.png')}" width="150" height="150" alt="С Новым годом!" style="display:block;width:150px;height:150px;border:0;"></td></tr>`;
    } catch {}
  }

  const accent = '#ff8a1f';
  return `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="dark">
  <title>${safeSubject}</title>
</head>
<body style="margin:0;padding:0;background-color:#0b0705;font-family:Arial,Helvetica,sans-serif;color:#efe4d6;">
  <div style="display:none;font-size:1px;color:#0b0705;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;">
    ${ny ? 'С наступающим Новым годом! HYPEGO — игровой мир начинается здесь.' : 'HYPEGO — игровой мир начинается здесь.'}
  </div>

  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#0b0705;width:100%;">
    <tr>
      <td align="center" style="padding:26px 14px 36px;">
        <table role="presentation" width="560" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:560px;border-collapse:separate;border-spacing:0;">
          ${ny ? `<tr><td align="center" style="padding:0 0 10px;">${garland()}</td></tr>` : ''}
          <tr>
            <td align="center" style="padding:8px 0 22px;">
              <div style="font-size:30px;line-height:36px;font-weight:900;letter-spacing:4px;color:#ffffff;">
                HYPE<span style="color:${accent};">GO</span>
              </div>
              <div style="padding-top:8px;font-size:11px;letter-spacing:3px;color:#a89782;">
                ${ny ? '❄ &nbsp;YOUR GAME. YOUR WORLD.&nbsp; ❄' : 'YOUR GAME. YOUR WORLD.'}
              </div>
            </td>
          </tr>

          <tr>
            <td style="padding:1px;border-radius:18px;background-color:#ff7a00;background-image:linear-gradient(135deg,#ff7a00,#6b3a12 55%,#ffad42);">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;background-color:#17100b;border-radius:17px;">
                ${mascot}
                <tr>
                  <td style="padding:30px 28px 30px;">
                    <div style="height:3px;width:54px;background-color:${accent};border-radius:4px;margin-bottom:22px;"></div>

                    <div style="font-size:23px;line-height:31px;font-weight:700;color:#ffffff;margin-bottom:20px;">
                      ${ny ? '🎄 ' : ''}${safeSubject}
                    </div>

                    <div style="font-size:15px;line-height:1.8;color:#e3d6c6;overflow-wrap:anywhere;">
                      ${body}
                    </div>

                    ${ny ? `<div style="margin-top:6px;padding:14px 16px;border-radius:12px;background-color:#241810;border:1px solid #ff7a0033;font-size:14px;line-height:1.6;color:#ffd9a8;">
                      ✨ Команда Hypego поздравляет вас с наступающим Новым годом! Пусть он будет полон побед, хорошей компании и тёплых игровых вечеров. 🎁
                    </div>` : ''}

                    <div style="margin-top:26px;padding-top:20px;border-top:1px solid #3a2a1c;font-size:12px;line-height:1.7;color:#a89782;">
                      Это автоматическое сообщение HYPEGO. Если вы не выполняли это действие, просто проигнорируйте письмо, если в нём не указано иное.
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td align="center" style="padding:24px 10px 0;font-size:12px;line-height:1.8;color:#8f7d69;">
              ${ny ? '❄ ✦ ❄ ✦ ❄<br>' : ''}HYPEGO © ${new Date().getFullYear()}<br>
              ${ny ? 'С Новым годом! Играй. Общайся. Создавай своё.' : 'Играй. Общайся. Создавай своё.'}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendEmail(
  to: string,
  subject: string,
  text: string,
  html: string
) {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 465);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_APP_PASSWORD;
  const from = process.env.SMTP_FROM || user;

  if (!host || !user || !pass || !from) {
    throw new Error('Настройки почты не заполнены в .env');
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: process.env.SMTP_SECURE
      ? process.env.SMTP_SECURE === 'true'
      : port === 465,
    auth: { user, pass },
  });

  await transporter.sendMail({
    from,
    to,
    subject,
    text,
    html: emailLayout(html, subject, await isNewYear()),
  });
}
