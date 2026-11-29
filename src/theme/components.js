// Component-এর class "recipe" — রঙ সরাসরি না লিখে token-ভিত্তিক Tailwind class ব্যবহার।
export const buttonVariants = {
  primary: "bg-primary text-on-primary hover:bg-primary-hover",
  secondary: "bg-primary-soft text-primary hover:bg-primary-soft/70",
  outline: "border border-border text-text-primary hover:bg-primary-soft",
  danger: "bg-danger text-on-primary hover:opacity-90",
  ghost: "text-text-secondary hover:bg-primary-soft hover:text-primary",
};

export const buttonSizes = {
  sm: "h-8 px-3 text-sm",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-6 text-base",
  icon: "h-9 w-9",
};
