function createFlaticonIcon(glyph) {
  return function FlaticonIcon({ size = 20, className = "", style, ...props }) {
    return (
      <i
        aria-hidden="true"
        className={`flaticon-icon fi fi-rr-${glyph}${className ? ` ${className}` : ""}`}
        style={{ fontSize: size, ...style }}
        {...props}
      />
    );
  };
}

export const ArrowRight = createFlaticonIcon("arrow-right");
export const ArrowUpRight = createFlaticonIcon("arrow-up-right");
export const BriefcaseBusiness = createFlaticonIcon("briefcase");
export const Building2 = createFlaticonIcon("building");
export const Check = createFlaticonIcon("check");
export const CheckCircle2 = createFlaticonIcon("check-circle");
export const Cpu = createFlaticonIcon("microchip");
export const DraftingCompass = createFlaticonIcon("drafting-compass");
export const Download = createFlaticonIcon("download");
export const Eye = createFlaticonIcon("eye");
export const EyeOff = createFlaticonIcon("eye-crossed");
export const Factory = createFlaticonIcon("industry-alt");
export const FileCheck2 = createFlaticonIcon("clipboard-check");
export const FilePlus2 = createFlaticonIcon("add-document");
export const FileText = createFlaticonIcon("document");
export const GraduationCap = createFlaticonIcon("graduation-cap");
export const HeartPulse = createFlaticonIcon("heart-rate");
export const Hotel = createFlaticonIcon("hotel");
export const LockKeyhole = createFlaticonIcon("lock");
export const LogOut = createFlaticonIcon("exit");
export const Mail = createFlaticonIcon("envelope");
export const Menu = createFlaticonIcon("menu-burger");
export const Pencil = createFlaticonIcon("pencil");
export const Search = createFlaticonIcon("search");
export const Shield = createFlaticonIcon("shield");
export const Sparkles = createFlaticonIcon("sparkles");
export const UsersRound = createFlaticonIcon("users");
export const UserRound = createFlaticonIcon("user");
export const X = createFlaticonIcon("cross");
