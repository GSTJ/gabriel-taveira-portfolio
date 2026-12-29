import { EMAIL_ADDR } from "../portfolio/profile";

type Doc = {
  title: string;
  intro: string;
  sections: readonly { title: string; body: readonly string[] }[];
};

const LIMITED_USE =
  "https://developers.google.com/terms/api-services-user-data-policy";

/** The day the text last changed. */
export const UPDATED = "2026-12-29";

/** What COTA is, and what it does with the data of who uses it. Google links to these pages. */
export const COTA = {
  "en-US": {
    nav: { home: "COTA", privacy: "Privacy", terms: "Terms" },
    updated: "Updated",
    policy: { label: "Google API Services User Data Policy", url: LIMITED_USE },
    docs: {
      home: {
        title: "COTA",
        intro:
          "A personal finance app. It puts bank accounts, cards, investments and bills in one place, and shows what was spent and what is due.",
        sections: [
          {
            title: "Who it is for",
            body: [
              "COTA is made by Gabriel Taveira for himself and the people he invites. It is not sold and has no public sign-up.",
            ],
          },
          {
            title: "Why it asks for Gmail",
            body: [
              "Receipts, bills and invoices arrive by email. COTA reads them to say what a purchase was, and to warn before a bill is late. It only reads: it cannot send, change or delete an email.",
            ],
          },
        ],
      },
      privacy: {
        title: "Privacy",
        intro: "What COTA reads, where it stays, and how to take it back.",
        sections: [
          {
            title: "What it reads from Google",
            body: [
              "With your permission, COTA reads the messages and attachments of the Gmail account you connect, and its address. The permission is read-only.",
            ],
          },
          {
            title: "What it is used for",
            body: [
              "To find receipts, bills, invoices, refunds and price changes, and show them to you in the app. Nothing else. There are no ads, and your data is not sold.",
            ],
          },
          {
            title: "Where it stays",
            body: [
              "On a private server that Gabriel keeps. The key to your account is stored encrypted. Each person sees only their own data in the app. As the one who runs the server, Gabriel can technically reach what is on it.",
            ],
          },
          {
            title: "Who else receives it",
            body: [
              "The text of an email can go to an AI service, today Anthropic or OpenAI, to find the amount, the due date and the company. It goes only for that. COTA does not use your data to train AI models. Nobody else receives it, unless the law requires it.",
            ],
          },
          {
            title: "How to leave",
            body: [
              "Remove the account inside the app, or at myaccount.google.com/permissions. COTA loses access at once. What was already read stays until you ask to delete it.",
              `To have everything deleted, or for any question, write to ${EMAIL_ADDR}.`,
            ],
          },
          {
            title: "Google's rules",
            body: [
              "COTA's use and transfer of information received from Google APIs adheres to the Google API Services User Data Policy, including the Limited Use requirements.",
            ],
          },
        ],
      },
      terms: {
        title: "Terms",
        intro: "The rules for using COTA.",
        sections: [
          {
            title: "Use",
            body: [
              "COTA is free and only for people who were invited. Connect only accounts that are yours. Access can end at any time, on either side.",
            ],
          },
          {
            title: "The numbers",
            body: [
              "They come from banks, emails and public sources, and can be late or wrong. Check with your bank before you pay, invest or declare. COTA is not financial, tax or legal advice, and it does not move money.",
            ],
          },
          {
            title: "Responsibility",
            body: [
              "COTA is offered as it is, with no promise that it will always be available. Nothing here takes away a right that the law of Brazil gives you.",
            ],
          },
          { title: "Contact", body: [EMAIL_ADDR] },
        ],
      },
    },
  },
  "pt-BR": {
    nav: { home: "COTA", privacy: "Privacidade", terms: "Termos" },
    updated: "Atualizado em",
    policy: {
      label: "Política de dados do usuário dos serviços de API do Google",
      url: LIMITED_USE,
    },
    docs: {
      home: {
        title: "COTA",
        intro:
          "Um app de finanças pessoais. Ele junta contas, cartões, investimentos e boletos em um lugar, e mostra o que foi gasto e o que vence.",
        sections: [
          {
            title: "Para quem é",
            body: [
              "O COTA é feito por Gabriel Taveira para uso próprio e de quem ele convida. Não é vendido e não tem cadastro aberto.",
            ],
          },
          {
            title: "Por que ele pede o Gmail",
            body: [
              "Recibos, boletos e faturas chegam por e-mail. O COTA lê esses e-mails para dizer o que foi cada compra e avisar antes de uma conta atrasar. Ele só lê: não envia, não muda e não apaga e-mail.",
            ],
          },
        ],
      },
      privacy: {
        title: "Privacidade",
        intro: "O que o COTA lê, onde fica guardado e como tirar.",
        sections: [
          {
            title: "O que ele lê do Google",
            body: [
              "Com a sua permissão, o COTA lê as mensagens e os anexos do Gmail que você conecta, e o endereço dele. A permissão é só de leitura.",
            ],
          },
          {
            title: "Para que serve",
            body: [
              "Para achar recibos, boletos, faturas, reembolsos e mudanças de preço, e mostrar para você no app. Mais nada. Não há anúncios, e os seus dados não são vendidos.",
            ],
          },
          {
            title: "Onde fica",
            body: [
              "Em um servidor privado, mantido pelo Gabriel. A chave da sua conta fica guardada com criptografia. No app, cada pessoa só vê os próprios dados. Como quem cuida do servidor, o Gabriel tem como chegar tecnicamente ao que está nele.",
            ],
          },
          {
            title: "Quem mais recebe",
            body: [
              "O texto de um e-mail pode ir para um serviço de IA, hoje a Anthropic ou a OpenAI, para achar o valor, o vencimento e a empresa. Vai só para isso. O COTA não usa os seus dados para treinar modelos de IA. Ninguém mais recebe, a não ser que a lei obrigue.",
            ],
          },
          {
            title: "Como sair",
            body: [
              "Tire a conta dentro do app ou em myaccount.google.com/permissions. O COTA perde o acesso na hora. O que já foi lido fica guardado até você pedir para apagar.",
              `Para apagar tudo, ou para qualquer dúvida, escreva para ${EMAIL_ADDR}.`,
            ],
          },
          {
            title: "As regras do Google",
            body: [
              "O uso e a transferência, pelo COTA, das informações recebidas das APIs do Google seguem a Política de dados do usuário dos serviços de API do Google, inclusive os requisitos de Uso Limitado.",
            ],
          },
        ],
      },
      terms: {
        title: "Termos",
        intro: "As regras para usar o COTA.",
        sections: [
          {
            title: "Uso",
            body: [
              "O COTA é grátis e só para quem foi convidado. Conecte apenas contas que são suas. O acesso pode terminar a qualquer momento, dos dois lados.",
            ],
          },
          {
            title: "Os números",
            body: [
              "Eles vêm de bancos, e-mails e fontes públicas, e podem chegar atrasados ou errados. Confira no seu banco antes de pagar, investir ou declarar. O COTA não é consultoria financeira, tributária ou jurídica, e não movimenta dinheiro.",
            ],
          },
          {
            title: "Responsabilidade",
            body: [
              "O COTA é oferecido como está, sem promessa de estar sempre no ar. Nada aqui tira um direito que a lei brasileira dá a você.",
            ],
          },
          { title: "Contato", body: [EMAIL_ADDR] },
        ],
      },
    },
  },
} as const satisfies Record<
  string,
  {
    nav: Record<"home" | "privacy" | "terms", string>;
    updated: string;
    policy: { label: string; url: string };
    docs: Record<"home" | "privacy" | "terms", Doc>;
  }
>;

export type DocName = "home" | "privacy" | "terms";
