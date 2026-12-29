import { MapPin, Store } from "lucide-react";
import { CITIES, CITY_LABELS } from "@/lib/labels";

const WAYS = [
  {
    icon: MapPin,
    title: "To the door",
    text: "A driver brings it to the address you give. They can call the person waiting to find the way. If nobody is there, you see what happened and we try again.",
  },
  {
    icon: Store,
    title: "To a pickup point",
    text: "Choose one when you book. An agent there hands it over. Add the email address of the person waiting and we tell them when it has arrived.",
  },
];

const QUESTIONS = [
  {
    question: "When do you collect my parcel?",
    answer: "Once it is paid. We look for a driver who is online in your town, and you get a message when they have it.",
  },
  {
    question: "Does the person waiting need an account?",
    answer: "No. They open the tracking page and type the tracking ID. It shows each step, and no names or addresses.",
  },
  {
    question: "What if they lose the PIN?",
    answer: "You can always see it in your account and send it to them again. Five wrong tries lock it for 15 minutes.",
  },
  {
    question: "What if my payment does not go through?",
    answer: "Your booking stays, and you can pay again from your account. Nothing is collected until it is paid.",
  },
];

export function Delivery() {
  return (
    <section className="mx-auto w-full max-w-[1240px] px-5 py-14 sm:px-7 lg:py-20">
      <h2 className="text-2xl leading-tight font-extrabold tracking-tight lg:text-[30px]">
        To the door, or to a pickup point
      </h2>
      <p className="mt-3 max-w-[62ch] leading-relaxed text-pretty text-muted-foreground">
        We collect and deliver in {CITIES.slice(0, -1).map((city) => CITY_LABELS[city]).join(", ")} and{" "}
        {CITY_LABELS[CITIES[CITIES.length - 1]]}.
      </p>
      <div className="mt-8 grid gap-8 border-t-4 border-primary pt-8 lg:grid-cols-2 lg:gap-16">
        {WAYS.map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex gap-4">
            <Icon size={26} aria-hidden="true" className="mt-0.5 shrink-0 text-secondary" />
            <div className="flex flex-col gap-1.5">
              <h3 className="text-lg leading-tight font-bold">{title}</h3>
              <p className="max-w-[48ch] leading-relaxed text-pretty text-muted-foreground">{text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Questions() {
  return (
    <section className="mx-auto grid w-full max-w-[1240px] gap-8 px-5 py-14 sm:px-7 lg:grid-cols-[1fr_2fr] lg:gap-20 lg:py-20">
      <h2 className="text-2xl leading-tight font-extrabold tracking-tight lg:text-[30px]">Good to know</h2>
      <dl className="grid gap-x-12 gap-y-8 sm:grid-cols-2">
        {QUESTIONS.map(({ question, answer }) => (
          <div key={question} className="flex flex-col gap-1.5">
            <dt className="text-lg leading-tight font-bold text-balance">{question}</dt>
            <dd className="leading-relaxed text-pretty text-muted-foreground">{answer}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
