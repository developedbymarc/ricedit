import nodemailer, { type Transporter } from "nodemailer";

export type EmailServiceOptions = {
  host: string;
  port: number;
  secure: boolean;
  user?: string;
  password?: string;
  from: string;
};

export class EmailService {
  private readonly transporter: Transporter;
  private readonly from: string;

  constructor(options: EmailServiceOptions) {
    this.from = options.from;
    this.transporter = nodemailer.createTransport({
      host: options.host,
      port: options.port,
      secure: options.secure,
      ...(options.user && options.password
        ? { auth: { user: options.user, pass: options.password } }
        : {}),
    });
  }

  async sendPasswordResetOtp(email: string, otp: string): Promise<void> {
    await this.transporter.sendMail({
      from: this.from,
      to: email,
      subject: "Your ricedit password reset code",
      text: `Your password reset code is ${otp}. It expires soon and can only be used once.`,
    });
  }
}
