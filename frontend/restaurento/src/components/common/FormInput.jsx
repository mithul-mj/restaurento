import { useFormContext } from "react-hook-form";

const FormInput = ({
  label,
  name,
  placeholder,
  icon: Icon,
  required,
  type = "text",
}) => {
  const {
    register,
    formState: { errors },
  } = useFormContext();
  const inputId = `field-${name}`;

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={inputId}
        className="text-sm font-medium text-gray-700 flex items-center gap-1.5"
      >
        {Icon && <Icon size={15} className="text-gray-400 shrink-0" />}
        <span>
          {label} {required && <span className="text-red-500">*</span>}
        </span>
      </label>
      <input
        id={inputId}
        type={type}
        {...register(name)}
        placeholder={placeholder}
        className={`w-full h-10 px-3.5 rounded-lg border text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 transition-colors ${
          errors[name]
            ? "border-red-500 bg-red-50/40 focus:border-red-500 focus:ring-red-500/15"
            : "border-gray-200 bg-white focus:border-[#ff5e00] focus:ring-[#ff5e00]/15"
        }`}
      />
      {errors[name] && (
        <p className="text-red-500 text-xs">{errors[name].message}</p>
      )}
    </div>
  );
};

export default FormInput;
