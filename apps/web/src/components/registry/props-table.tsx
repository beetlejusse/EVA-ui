import type { PropDef } from "@evaui/registry";

export function PropsTable({ props }: { props: PropDef[] }) {
  return (
    <div className="w-full overflow-x-auto rounded-xl border border-border">
      <table className="w-full border-collapse text-sm">
        <caption className="sr-only">Component props</caption>
        <thead>
          <tr className="bg-muted/50 text-left">
            <th scope="col" className="px-4 py-2.5 font-medium text-foreground">
              Prop
            </th>
            <th scope="col" className="px-4 py-2.5 font-medium text-foreground">
              Type
            </th>
            <th scope="col" className="px-4 py-2.5 font-medium text-foreground">
              Default
            </th>
            <th scope="col" className="px-4 py-2.5 font-medium text-foreground">
              Description
            </th>
          </tr>
        </thead>
        <tbody>
          {props.map((prop) => (
            <tr key={prop.name} className="border-t border-border align-top">
              <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-medium text-foreground">
                {prop.name}
                {prop.required ? <span className="ml-1 text-destructive">*</span> : null}
              </td>
              <td className="px-4 py-3">
                <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-muted-foreground">
                  {prop.type}
                </code>
              </td>
              <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-muted-foreground">
                {prop.default ?? "—"}
              </td>
              <td className="px-4 py-3 text-muted-foreground">{prop.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
