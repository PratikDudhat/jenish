export default function HeadingSmall({ title, description }: { title: string; description?: string }) {
    return (
        <header className="rtl:text-right">
            <h3 className="mb-0.5 text-base font-medium dark:text-gray-100">{title}</h3>
            {description && <p className="text-muted-foreground text-sm dark:text-gray-400">{description}</p>}
        </header>
    );
}
