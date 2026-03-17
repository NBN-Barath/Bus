import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface FormInputProps {
  label: string;
  type?: string;
  placeholder?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  id?: string;
}

const FormInput = ({ label, type = "text", placeholder, value, onChange, id }: FormInputProps) => {
  const inputId = id || label.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="space-y-1.5">
      <Label htmlFor={inputId} className="text-sm font-semibold text-foreground">
        {label}
      </Label>
      <Input
        id={inputId}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="h-11 bg-background border-border focus:ring-2 focus:ring-primary/20 focus:border-primary"
      />
    </div>
  );
};

export default FormInput;