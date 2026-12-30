import Link from "next/link";

// Reusable card. Pass title, description, image (URL or element) and action for list items,
// or just children. `mint` tints it, `as` changes the tag, and `href` makes it a link.
export default function Card({ title, description, image, action, as = "div", href, mint, className = "", children, ...props }) {
  const Tag = href ? Link : as;
  return (
    <Tag href={href} className={`${mint ? "card-mint" : "card"} ${className}`.trim()} {...props}>
      {(image || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {typeof image === "string" ? <img src={image} alt="" className="h-40 w-full rounded-xl object-cover" /> : image}
          {action}
        </div>
      )}
      {title && <h3 className="text-lg font-bold">{title}</h3>}
      {description && <p className="mt-2 text-[13px] leading-relaxed text-muted">{description}</p>}
      {children}
    </Tag>
  );
}
