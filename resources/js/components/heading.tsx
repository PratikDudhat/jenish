export function Heading({ title, description, className }: { title: string; description?: string; className?: string }) {
    return (
        <div className={`${className || ''} rtl:text-right`}>
            <h2 className="text-xl font-semibold tracking-tight dark:text-gray-100">{title}</h2>
            {description && <p className="text-muted-foreground text-sm dark:text-gray-400">{description}</p>}
        </div>
    );
}

export default Heading;
