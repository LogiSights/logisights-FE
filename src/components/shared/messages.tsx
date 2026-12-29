import { CircleAlert, CircleCheck, Info, LoaderCircle, TriangleAlert } from "lucide-react";
import { Toaster } from "sonner";

/** Short messages at the top right, clear of the buttons at the bottom of a phone. Styled in globals.css. */
export function Messages() {
  return (
    <Toaster
      closeButton
      position="top-right"
      duration={5000}
      offset={{ top: 84, right: 16 }}
      mobileOffset={{ top: 76, right: 12, left: 12 }}
      icons={{
        success: <CircleCheck aria-hidden="true" />,
        error: <CircleAlert aria-hidden="true" />,
        warning: <TriangleAlert aria-hidden="true" />,
        info: <Info aria-hidden="true" />,
        loading: <LoaderCircle className="animate-spin" aria-hidden="true" />,
      }}
    />
  );
}
