"""Seed de plantillas de correo por defecto para Oly Official."""

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.database import SessionLocal
from app.models import EmailTemplate

TEMPLATES = [
    {
        "key": "welcome",
        "name": "Bienvenida",
        "subject": "¡Bienvenido/a a {{plataforma}}, {{nombre}}! 🎉",
        "description": "Se envía al registrarse un nuevo cliente.",
        "body": """<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f5f0eb;font-family:'Segoe UI',Arial,sans-serif">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f0eb;padding:32px 16px">
    <tr><td align="center">
      <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.06)">
        <tr><td style="background:linear-gradient(135deg,#c2410c,#ea580c);padding:32px 40px;text-align:center">
          <h1 style="margin:0;color:#ffffff;font-size:28px;font-weight:700">{{plataforma}}</h1>
          <p style="margin:8px 0 0;color:rgba(255,255,255,0.85);font-size:14px">Ropa deportiva para mujeres</p>
        </td></tr>
        <tr><td style="padding:40px">
          <h2 style="margin:0 0 16px;color:#1c1917;font-size:22px">¡Hola, {{nombre}}! 👋</h2>
          <p style="margin:0 0 16px;color:#44403c;font-size:15px;line-height:1.6">
            Gracias por crear tu cuenta en <strong>{{plataforma}}</strong>. Ya puedes explorar nuestro catálogo
            de ropa deportiva, guardar tus favoritos y hacer tus pedidos.
          </p>
          <p style="margin:0 0 24px;color:#44403c;font-size:15px;line-height:1.6">
            Si tienes alguna pregunta, no dudes en contactarnos.
          </p>
          <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto">
            <tr><td style="background:#c2410c;border-radius:10px">
              <a href="{{link}}" style="display:inline-block;padding:14px 32px;color:#ffffff;font-weight:600;font-size:15px;text-decoration:none">Ir a la tienda</a>
            </td></tr>
          </table>
        </td></tr>
        <tr><td style="padding:24px 40px;background:#fafaf9;border-top:1px solid #f0f0f0;text-align:center">
          <p style="margin:0;color:#a8a29e;font-size:12px">
            © {{plataforma}} · <a href="mailto:{{soporte}}" style="color:#c2410c;text-decoration:none">{{soporte}}</a>
          </p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>""",
    },
    {
        "key": "reset_password",
        "name": "Restablecer contraseña",
        "subject": "Restablece tu contraseña — {{plataforma}}",
        "description": "Se envía cuando el usuario solicita restablecer su contraseña.",
        "body": """<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f5f0eb;font-family:'Segoe UI',Arial,sans-serif">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f0eb;padding:32px 16px">
    <tr><td align="center">
      <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.06)">
        <tr><td style="background:linear-gradient(135deg,#c2410c,#ea580c);padding:32px 40px;text-align:center">
          <h1 style="margin:0;color:#ffffff;font-size:28px;font-weight:700">{{plataforma}}</h1>
        </td></tr>
        <tr><td style="padding:40px">
          <h2 style="margin:0 0 16px;color:#1c1917;font-size:22px">Restablecer contraseña</h2>
          <p style="margin:0 0 16px;color:#44403c;font-size:15px;line-height:1.6">
            Hola <strong>{{nombre}}</strong>, recibimos una solicitud para restablecer tu contraseña.
          </p>
          <p style="margin:0 0 24px;color:#44403c;font-size:15px;line-height:1.6">
            Haz clic en el botón para crear una nueva contraseña. Este enlace expira en <strong>{{expira}}</strong>.
          </p>
          <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto">
            <tr><td style="background:#c2410c;border-radius:10px">
              <a href="{{link}}" style="display:inline-block;padding:14px 32px;color:#ffffff;font-weight:600;font-size:15px;text-decoration:none">Restablecer contraseña</a>
            </td></tr>
          </table>
          <p style="margin:24px 0 0;color:#a8a29e;font-size:12px;line-height:1.5">
            Si no solicitaste este cambio, puedes ignorar este correo. Tu contraseña no será modificada.
          </p>
        </td></tr>
        <tr><td style="padding:24px 40px;background:#fafaf9;border-top:1px solid #f0f0f0;text-align:center">
          <p style="margin:0;color:#a8a29e;font-size:12px">
            © {{plataforma}} · <a href="mailto:{{soporte}}" style="color:#c2410c;text-decoration:none">{{soporte}}</a>
          </p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>""",
    },
    {
        "key": "order_created",
        "name": "Pedido creado",
        "subject": "Tu pedido #{{orden}} fue recibido — {{plataforma}}",
        "description": "Se envía cuando se crea un pedido online.",
        "body": """<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f5f0eb;font-family:'Segoe UI',Arial,sans-serif">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f0eb;padding:32px 16px">
    <tr><td align="center">
      <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.06)">
        <tr><td style="background:linear-gradient(135deg,#c2410c,#ea580c);padding:32px 40px;text-align:center">
          <h1 style="margin:0;color:#ffffff;font-size:28px;font-weight:700">{{plataforma}}</h1>
          <p style="margin:8px 0 0;color:rgba(255,255,255,0.85);font-size:14px">Confirmación de pedido</p>
        </td></tr>
        <tr><td style="padding:40px">
          <h2 style="margin:0 0 8px;color:#1c1917;font-size:22px">¡Gracias, {{nombre}}! 🛍️</h2>
          <p style="margin:0 0 24px;color:#44403c;font-size:15px;line-height:1.6">
            Recibimos tu pedido <strong>#{{orden}}</strong>. Estamos esperando la confirmación de tu pago.
          </p>
          <div style="background:#fafaf9;border-radius:12px;padding:20px;margin-bottom:24px">
            <p style="margin:0 0 8px;font-size:13px;color:#78716c;text-transform:uppercase;font-weight:600">Resumen</p>
            {{productos}}
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:12px">
              <tr><td style="padding:4px 0;color:#44403c;font-size:14px">Subtotal</td><td style="padding:4px 0;text-align:right;color:#44403c;font-size:14px">{{subtotal}}</td></tr>
              <tr><td style="padding:4px 0;color:#44403c;font-size:14px">Descuento</td><td style="padding:4px 0;text-align:right;color:#44403c;font-size:14px">{{descuento}}</td></tr>
              <tr><td style="padding:4px 0;color:#44403c;font-size:14px">Impuesto</td><td style="padding:4px 0;text-align:right;color:#44403c;font-size:14px">{{impuesto}}</td></tr>
              <tr><td style="padding:4px 0;color:#44403c;font-size:14px">Envío</td><td style="padding:4px 0;text-align:right;color:#44403c;font-size:14px">{{envio}}</td></tr>
              <tr><td style="padding:8px 0 4px;color:#1c1917;font-size:16px;font-weight:700;border-top:2px solid #e7e5e4">Total</td><td style="padding:8px 0 4px;text-align:right;color:#c2410c;font-size:16px;font-weight:700;border-top:2px solid #e7e5e4">{{total}} {{moneda}}</td></tr>
            </table>
          </div>
          <p style="margin:0 0 8px;color:#44403c;font-size:14px">
            <strong>Método de pago:</strong> {{metodo_pago}}
          </p>
          <p style="margin:0 0 24px;color:#44403c;font-size:14px">
            <strong>Referencia:</strong> {{referencia}}
          </p>
          <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto">
            <tr><td style="background:#c2410c;border-radius:10px">
              <a href="{{link}}" style="display:inline-block;padding:14px 32px;color:#ffffff;font-weight:600;font-size:15px;text-decoration:none">Ver mi pedido</a>
            </td></tr>
          </table>
        </td></tr>
        <tr><td style="padding:24px 40px;background:#fafaf9;border-top:1px solid #f0f0f0;text-align:center">
          <p style="margin:0;color:#a8a29e;font-size:12px">
            © {{plataforma}} · <a href="mailto:{{soporte}}" style="color:#c2410c;text-decoration:none">{{soporte}}</a>
          </p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>""",
    },
    {
        "key": "payment_confirmed",
        "name": "Pago confirmado",
        "subject": "¡Pago confirmado! Pedido #{{orden}} — {{plataforma}}",
        "description": "Se envía cuando se confirma el pago de un pedido.",
        "body": """<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f5f0eb;font-family:'Segoe UI',Arial,sans-serif">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f0eb;padding:32px 16px">
    <tr><td align="center">
      <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.06)">
        <tr><td style="background:linear-gradient(135deg,#16a34a,#22c55e);padding:32px 40px;text-align:center">
          <h1 style="margin:0;color:#ffffff;font-size:28px;font-weight:700">{{plataforma}}</h1>
          <p style="margin:8px 0 0;color:rgba(255,255,255,0.85);font-size:14px">Pago confirmado ✓</p>
        </td></tr>
        <tr><td style="padding:40px">
          <h2 style="margin:0 0 8px;color:#1c1917;font-size:22px">¡Tu pago fue confirmado, {{nombre}}! ✅</h2>
          <p style="margin:0 0 24px;color:#44403c;font-size:15px;line-height:1.6">
            El pago de tu pedido <strong>#{{orden}}</strong> ha sido verificado. Estamos preparando tu envío.
          </p>
          <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:20px;margin-bottom:24px">
            <p style="margin:0 0 8px;font-size:13px;color:#166534;text-transform:uppercase;font-weight:600">Detalle del pedido</p>
            {{productos}}
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:12px">
              <tr><td style="padding:4px 0;color:#44403c;font-size:14px">Subtotal</td><td style="padding:4px 0;text-align:right;color:#44403c;font-size:14px">{{subtotal}}</td></tr>
              <tr><td style="padding:4px 0;color:#44403c;font-size:14px">Descuento</td><td style="padding:4px 0;text-align:right;color:#44403c;font-size:14px">{{descuento}}</td></tr>
              <tr><td style="padding:4px 0;color:#44403c;font-size:14px">Impuesto</td><td style="padding:4px 0;text-align:right;color:#44403c;font-size:14px">{{impuesto}}</td></tr>
              <tr><td style="padding:4px 0;color:#44403c;font-size:14px">Envío</td><td style="padding:4px 0;text-align:right;color:#44403c;font-size:14px">{{envio}}</td></tr>
              <tr><td style="padding:8px 0 4px;color:#1c1917;font-size:16px;font-weight:700;border-top:2px solid #e7e5e4">Total pagado</td><td style="padding:8px 0 4px;text-align:right;color:#16a34a;font-size:16px;font-weight:700;border-top:2px solid #e7e5e4">{{total}} {{moneda}}</td></tr>
            </table>
          </div>
          <p style="margin:0 0 8px;color:#44403c;font-size:14px">
            <strong>Método de pago:</strong> {{metodo_pago}}
          </p>
          <p style="margin:0 0 24px;color:#44403c;font-size:14px">
            <strong>Referencia:</strong> {{referencia}}
          </p>
          <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto">
            <tr><td style="background:#16a34a;border-radius:10px">
              <a href="{{link}}" style="display:inline-block;padding:14px 32px;color:#ffffff;font-weight:600;font-size:15px;text-decoration:none">Ver mi pedido</a>
            </td></tr>
          </table>
        </td></tr>
        <tr><td style="padding:24px 40px;background:#fafaf9;border-top:1px solid #f0f0f0;text-align:center">
          <p style="margin:0;color:#a8a29e;font-size:12px">
            © {{plataforma}} · <a href="mailto:{{soporte}}" style="color:#c2410c;text-decoration:none">{{soporte}}</a>
          </p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>""",
    },
    {
        "key": "order_cancelled",
        "name": "Pedido cancelado",
        "subject": "Tu pedido #{{orden}} fue cancelado — {{plataforma}}",
        "description": "Se envía cuando se cancela un pedido.",
        "body": """<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f5f0eb;font-family:'Segoe UI',Arial,sans-serif">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f0eb;padding:32px 16px">
    <tr><td align="center">
      <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.06)">
        <tr><td style="background:linear-gradient(135deg,#dc2626,#ef4444);padding:32px 40px;text-align:center">
          <h1 style="margin:0;color:#ffffff;font-size:28px;font-weight:700">{{plataforma}}</h1>
          <p style="margin:8px 0 0;color:rgba(255,255,255,0.85);font-size:14px">Pedido cancelado</p>
        </td></tr>
        <tr><td style="padding:40px">
          <h2 style="margin:0 0 8px;color:#1c1917;font-size:22px">Tu pedido #{{orden}} fue cancelado</h2>
          <p style="margin:0 0 24px;color:#44403c;font-size:15px;line-height:1.6">
            Hola <strong>{{nombre}}</strong>, lamentamos informarte que tu pedido <strong>#{{orden}}</strong> ha sido cancelado.
          </p>
          <div style="background:#fef2f2;border:1px solid #fecaca;border-radius:12px;padding:20px;margin-bottom:24px">
            <p style="margin:0 0 8px;font-size:13px;color:#991b1b;text-transform:uppercase;font-weight:600">Detalle del pedido cancelado</p>
            {{productos}}
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:12px">
              <tr><td style="padding:4px 0;color:#44403c;font-size:14px">Subtotal</td><td style="padding:4px 0;text-align:right;color:#44403c;font-size:14px">{{subtotal}}</td></tr>
              <tr><td style="padding:4px 0;color:#44403c;font-size:14px">Descuento</td><td style="padding:4px 0;text-align:right;color:#44403c;font-size:14px">{{descuento}}</td></tr>
              <tr><td style="padding:4px 0;color:#44403c;font-size:14px">Impuesto</td><td style="padding:4px 0;text-align:right;color:#44403c;font-size:14px">{{impuesto}}</td></tr>
              <tr><td style="padding:4px 0;color:#44403c;font-size:14px">Envío</td><td style="padding:4px 0;text-align:right;color:#44403c;font-size:14px">{{envio}}</td></tr>
              <tr><td style="padding:8px 0 4px;color:#1c1917;font-size:16px;font-weight:700;border-top:2px solid #e7e5e4">Total</td><td style="padding:8px 0 4px;text-align:right;color:#dc2626;font-size:16px;font-weight:700;border-top:2px solid #e7e5e4">{{total}} {{moneda}}</td></tr>
            </table>
          </div>
          <p style="margin:0 0 24px;color:#44403c;font-size:15px;line-height:1.6">
            Si tienes preguntas sobre esta cancelación, contáctanos. Si ya realizaste un pago, el reembolso se procesará según el método de pago utilizado.
          </p>
          <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto">
            <tr><td style="background:#c2410c;border-radius:10px">
              <a href="{{link}}" style="display:inline-block;padding:14px 32px;color:#ffffff;font-weight:600;font-size:15px;text-decoration:none">Ir a la tienda</a>
            </td></tr>
          </table>
        </td></tr>
        <tr><td style="padding:24px 40px;background:#fafaf9;border-top:1px solid #f0f0f0;text-align:center">
          <p style="margin:0;color:#a8a29e;font-size:12px">
            © {{plataforma}} · <a href="mailto:{{soporte}}" style="color:#c2410c;text-decoration:none">{{soporte}}</a>
          </p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>""",
    },
]


def seed_email_templates(db):
    created = 0
    for t in TEMPLATES:
        existing = db.query(EmailTemplate).filter(EmailTemplate.key == t["key"]).first()
        if existing:
            print(f"  Plantilla '{t['key']}' ya existe, se omite.")
            continue
        template = EmailTemplate(
            key=t["key"],
            name=t["name"],
            subject=t["subject"],
            body=t["body"],
            description=t["description"],
            is_active=True,
        )
        db.add(template)
        created += 1
        print(f"  Plantilla '{t['key']}' creada.")
    db.commit()
    return created


if __name__ == "__main__":
    from app.database import SessionLocal
    db = SessionLocal()
    try:
        print("Creando plantillas de correo...")
        n = seed_email_templates(db)
        print(f"\n{n} plantillas creadas.")
    finally:
        db.close()
