import { fireEvent, render, screen, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PaymentStep } from "@/components/wizard/payment-step";
import { I18nProvider, useI18n } from "@/lib/i18n";
import { ReportProvider, useReport } from "@/lib/report-context";

function Harness() {
  const { currentStep, details, updateDetails, resetAll } = useReport();
  const { setLanguage } = useI18n();
  return (
    <>
      <button onClick={() => setLanguage("en")}>English</button>
      <button onClick={() => updateDetails("reminderEmail", "test@example.com")}>
        Set details
      </button>
      <button onClick={resetAll}>Reset</button>
      <output aria-label="Current step">{currentStep}</output>
      <output aria-label="Saved email">{details.reminderEmail}</output>
      <PaymentStep />
    </>
  );
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("free payment preview", () => {
  it("continues to uploads for ₪0 without contacting Morning or changing the user's details", () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    render(
      <I18nProvider>
        <ReportProvider>
          <Harness />
        </ReportProvider>
      </I18nProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "English" }));
    fireEvent.click(screen.getByRole("button", { name: "Set details" }));
    expect(screen.getByText("Amount due now")).toBeVisible();
    expect(screen.getByText("₪0", { exact: true })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Continue to upload — ₪0" }));
    expect(screen.getByLabelText("Current step")).toHaveTextContent("3");
    expect(screen.getByLabelText("Saved email")).toHaveTextContent("test@example.com");
    expect(fetch).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByLabelText("Current step")).toHaveTextContent("1");
    expect(screen.getByLabelText("Saved email")).toHaveTextContent("test@example.com");
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByLabelText("Saved email")).toBeEmptyDOMElement();
  });
});
