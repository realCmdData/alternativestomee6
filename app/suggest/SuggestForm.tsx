"use client";
import Script from "next/script";
import { startTransition, useActionState, useEffect, useState } from "react";
import { CircleCheckIcon, TriangleAlertIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { suggest, type SuggestState } from "./actions";

declare global {
  interface Window { hcaptcha?: { reset: () => void } }
}

const Optional = () => <span className="font-normal text-muted-foreground">(optional)</span>;

function YesNo({ name, legend, value, onChange, children }: { name: string; legend: string; value: string; onChange: (v: string) => void; children?: React.ReactNode }) {
  return (
    <FieldSet className="gap-3">
      <FieldLegend variant="label" className="mb-0">{legend}</FieldLegend>
      <RadioGroup name={name} required value={value} onValueChange={(v) => onChange(v as string)} className="flex gap-6">
        {["yes", "no"].map((v) => (
          <Field key={v} orientation="horizontal" className="w-auto">
            <RadioGroupItem value={v} id={`${name}-${v}`} />
            <FieldLabel htmlFor={`${name}-${v}`} className="font-normal">{v === "yes" ? "Yes" : "No"}</FieldLabel>
          </Field>
        ))}
      </RadioGroup>
      {children}
    </FieldSet>
  );
}

export default function SuggestForm({ options, preset, sitekey }: { options: { value: string; label: string }[]; preset?: string; sitekey?: string }) {
  const [state, action, pending] = useActionState<SuggestState, FormData>(suggest, {});
  const [t] = useState(() => Date.now());
  const [affiliated, setAffiliated] = useState("");
  const [openSource, setOpenSource] = useState("");
  // The captcha script is heavy, so it only loads once someone starts filling in the form.
  const [wantCaptcha, setWantCaptcha] = useState(false);

  // A token works once; a rejected submission needs a fresh one.
  useEffect(() => {
    if (state.error) window.hcaptcha?.reset();
  }, [state]);

  if (state.ok)
    return (
      <Alert role="status">
        <CircleCheckIcon className="text-free" />
        <AlertTitle>Thanks, we got it.</AlertTitle>
        <AlertDescription>We review every suggestion, and if it makes the list you&apos;ll see it on the site.</AlertDescription>
      </Alert>
    );

  const big = "h-10 px-3 text-base md:text-[0.9375rem]";
  return (
    <form
      onFocus={() => setWantCaptcha(true)}
      // Submitting by hand keeps what people typed if the server sends back an error.
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
    >
      <input type="hidden" name="t" value={t} />
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label>Company <input name="company" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <FieldGroup className="gap-6">
        <Field>
          <FieldLabel htmlFor="name">Bot name</FieldLabel>
          <Input className={big} id="name" name="name" required maxLength={80} autoComplete="off" />
        </Field>
        <Field>
          <FieldLabel htmlFor="url">Website</FieldLabel>
          <Input className={big} id="url" name="url" type="url" required pattern="https://.+" placeholder="https://" maxLength={300} />
        </Field>
        <Field>
          <FieldLabel htmlFor="feature">What does it replace?</FieldLabel>
          <NativeSelect id="feature" name="feature" required defaultValue={preset ?? ""} className="w-full [&>select]:h-10 [&>select]:text-base md:[&>select]:text-[0.9375rem]">
            <NativeSelectOption value="" disabled>Choose a MEE6 feature</NativeSelectOption>
            {options.map((o) => <NativeSelectOption key={o.value} value={o.value}>{o.label}</NativeSelectOption>)}
          </NativeSelect>
        </Field>
        <Field>
          <FieldLabel htmlFor="price">Pricing <Optional /></FieldLabel>
          <Input className={big} id="price" name="price" maxLength={120} placeholder="e.g. Free, or Premium $5/mo for extra panels" />
        </Field>
        <Field>
          <FieldLabel htmlFor="why">Why should it be on the list?</FieldLabel>
          <Textarea id="why" name="why" required minLength={20} maxLength={2000} className="min-h-32 text-base md:text-[0.9375rem]" />
          <FieldDescription>What does it do better than MEE6? What&apos;s free, what&apos;s paid?</FieldDescription>
        </Field>
        <YesNo name="affiliated" legend="Are you the bot's owner, or connected to it in any way?" value={affiliated} onChange={setAffiliated}>
          {affiliated === "yes" && (
            <Field>
              <FieldLabel htmlFor="affiliation">How are you connected? <Optional /></FieldLabel>
              <Input className={big} id="affiliation" name="affiliation" maxLength={200} placeholder="e.g. I'm the developer, or I moderate its support server" />
            </Field>
          )}
          <FieldDescription>That&apos;s fine either way. It helps us review the suggestion fairly.</FieldDescription>
        </YesNo>
        <YesNo name="openSource" legend="Is it open source?" value={openSource} onChange={setOpenSource}>
          {openSource === "yes" && (
            <Field>
              <FieldLabel htmlFor="repo">Link to the source code</FieldLabel>
              <Input className={big} id="repo" name="repo" type="url" pattern="https://.+" placeholder="https://github.com/…" maxLength={300} required />
            </Field>
          )}
        </YesNo>
        <Field>
          <FieldLabel htmlFor="submitter">Your Discord or GitHub username <Optional /></FieldLabel>
          <Input className={big} id="submitter" name="submitter" maxLength={60} autoComplete="off" />
          <FieldDescription>Suggestions are posted publicly on our GitHub, so leave this empty if you&apos;d rather stay anonymous.</FieldDescription>
        </Field>
        {sitekey && (
          <>
            {wantCaptcha && <Script src="https://js.hcaptcha.com/1/api.js" strategy="afterInteractive" />}
            <div className="h-captcha min-h-[78px]" data-sitekey={sitekey} />
          </>
        )}
        {state.error && (
          <Alert variant="destructive" role="alert">
            <TriangleAlertIcon />
            <AlertDescription>{state.error}</AlertDescription>
          </Alert>
        )}
        <div>
          <Button type="submit" size="lg" className="h-11 px-6 text-base" disabled={pending}>{pending ? "Sending…" : "Send suggestion"}</Button>
        </div>
      </FieldGroup>
    </form>
  );
}
