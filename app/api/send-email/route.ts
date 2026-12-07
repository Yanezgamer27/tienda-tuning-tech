import { NextResponse } from 'next/server';
import { Resend } from 'resend';

// Inicializamos Resend con tu variable de entorno
const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
  try {
    const { customerName, customerEmail, totalAmount, paymentMethod, shippingAddress } = await request.json();

    const data = await resend.emails.send({
      from: 'Tuning Tech Pro Shop <onboarding@resend.dev>', // O tu dominio verificado en Resend
      to: [customerEmail],
      subject: '¡Confirmación de tu pedido en Tuning Tech Pro Shop!',
      html: `
        <div style="font-family: Arial, sans-serif; background-color: #000; color: #fff; padding: 30px; border-radius: 10px;">
          <h2 style="color: #fbbf24; text-transform: uppercase;">¡Gracias por tu compra, ${customerName}!</h2>
          <p style="color: #a1a1aa; font-size: 14px;">Tu pedido ha sido registrado con éxito en nuestro sistema de ingeniería automotriz.</p>
          
          <div style="background-color: #18181b; padding: 20px; border-radius: 8px; margin: 20px 0; border: 1px solid #27272a;">
            <p style="margin: 5px 0;"><strong>Total Pagado:</strong> <span style="color: #fbbf24;">$${Number(totalAmount).toLocaleString('es-MX')} MXN</span></p>
            <p style="margin: 5px 0;"><strong>Método de Pago:</strong> ${paymentMethod}</p>
            <p style="margin: 5px 0;"><strong>Dirección de Envío:</strong> ${shippingAddress}</p>
          </div>

          <p style="color: #71717a; font-size: 12px;">En breve prepararemos tus accesorios de alto rendimiento para su despacho.</p>
          <hr style="border: 0; border-top: 1px solid #27272a; margin: 20px 0;" />
          <p style="color: #52525b; font-size: 10px; text-align: center;">© 2026 Tuning Tech Pro Shop. Todos los derechos reservados.</p>
        </div>
      `,
    });

    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    console.error('Error al enviar correo con Resend:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}