import { useId, useState } from "react";
import { addMonths, format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { CalendarIcon, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function maskValidade(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  return digits.slice(0, 2) + (digits.length > 2 ? "/" + digits.slice(2, 4) : "") +
    (digits.length > 4 ? "/" + digits.slice(4) : "");
}

export function parseValidade(value: string): Date | undefined {
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(value)) return undefined;
  const [day, month, year] = value.split("/").map(Number);
  if (year < 1 || month < 1 || month > 12 || day < 1 || day > 31) return undefined;
  const date = new Date(0);
  date.setHours(0, 0, 0, 0);
  date.setFullYear(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : undefined;
}

function displayValidade(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : "";
}

/** Only confirmation commits an ISO date (or an empty optional value) to the form. */
export function ValidadeDatePicker({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [month, setMonth] = useState(new Date());
  const [yearText, setYearText] = useState("");
  const [yearsOpen, setYearsOpen] = useState(false);
  const selected = parseValidade(draft);
  const invalid = draft !== "" && !selected;
  const changeMonth = (date: Date) => {
    setMonth(date);
    setYearText(String(date.getFullYear()));
  };
  const openPicker = (next: boolean) => {
    if (next) {
      setYearsOpen(false);
      const text = displayValidade(value);
      setDraft(text);
      const initial = parseValidade(text) ?? new Date();
      const first = new Date(initial);
      first.setDate(1);
      changeMonth(first);
    }
    setOpen(next);
  };
  return (
    <Dialog open={open} onOpenChange={openPicker}>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" aria-label="Validade (opcional)" className="w-full justify-start text-left font-normal">
          <CalendarIcon className="mr-2 h-4 w-4" />
          {value ? displayValidade(value) : <span className="text-muted-foreground">DD/MM/AAAA</span>}
        </Button>
      </DialogTrigger>
      <DialogContent className="w-[calc(100%-24px)] max-w-[520px] max-h-[calc(100dvh-24px)] overflow-y-auto rounded-xl p-4 sm:p-5" onOpenAutoFocus={(event) => event.preventDefault()}>
        <DialogHeader className="border-b pb-4">
          <DialogTitle className="flex items-center gap-3 text-xl"><CalendarIcon className="h-7 w-7 shrink-0 text-primary" />Selecionar validade</DialogTitle>
          <DialogDescription className="sr-only">Digite a data ou escolha no calendário. A validade é opcional.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3 pt-3">
          <div className="space-y-1">
            <div className="flex items-center justify-between"><Label htmlFor={id} className="text-base font-semibold">Data de validade</Label><span className="rounded-full bg-primary/10 px-2 py-0.5 text-sm text-primary">Opcional</span></div>
            <Input id={id} className="h-12 border-primary text-base" type="text" inputMode="numeric" autoComplete="off" placeholder="DD/MM/AAAA" maxLength={10}
              value={draft} aria-invalid={invalid} aria-describedby={invalid ? `${id}-error` : undefined}
              onChange={(event) => {
                const text = maskValidade(event.target.value);
                setDraft(text);
                const date = parseValidade(text);
                if (date) { const first = new Date(date); first.setDate(1); changeMonth(first); }
              }} />
            {invalid && <p id={`${id}-error`} role="alert" className="text-sm text-destructive">Informe uma data válida no formato DD/MM/AAAA.</p>}
            <p className="text-sm text-muted-foreground">Digite a data (ex.: 15/08/2027) ou selecione no calendário abaixo.</p>
          </div>
          <p className="border-t pt-3 font-semibold">Selecionar no calendário</p>
          <div className="flex items-end gap-2">
            <Button type="button" variant="outline" size="icon" className="h-11 w-11 shrink-0" aria-label="Mês anterior" disabled={month.getFullYear() === 1 && month.getMonth() === 0} onClick={() => changeMonth(addMonths(month, -1))}><ChevronLeft className="h-5 w-5" /></Button>
            <div className="min-w-0 flex-1 space-y-1">
              <Label>Mês</Label>
              <Select value={String(month.getMonth())} onValueChange={(value) => { const date = new Date(month); date.setMonth(Number(value)); changeMonth(date); }}>
                <SelectTrigger aria-label="Mês exibido" className="h-11 capitalize"><SelectValue /></SelectTrigger>
                <SelectContent>{Array.from({ length: 12 }, (_, i) => <SelectItem key={i} value={String(i)} className="min-h-11">{format(new Date(2026, i, 1), "MMMM", { locale: ptBR })}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="w-28 space-y-1">
              <Label htmlFor={`${id}-year`}>Ano</Label>
              <div className="relative">
              <Input id={`${id}-year`} aria-label="Ano exibido" inputMode="numeric" className="h-11 pr-9" maxLength={4} value={yearText} onBlur={() => setYearText(String(month.getFullYear()))} onChange={(event) => {
                const text = event.target.value.replace(/\D/g, "").slice(0, 4);
                setYearText(text);
                const year = Number(text);
                if (year >= 1 && year <= 9999) { const date = new Date(month); date.setFullYear(year); setMonth(date); }
              }} />
              <Popover open={yearsOpen} onOpenChange={setYearsOpen}>
                <PopoverTrigger asChild><Button type="button" variant="ghost" aria-label="Escolher ano" className="absolute right-0 top-0 h-11 w-9 p-0"><ChevronDown className="h-4 w-4" /></Button></PopoverTrigger>
                <PopoverContent className="pointer-events-auto w-64 p-2" align="end">
                  <p className="mb-2 text-sm text-muted-foreground">Escolha abaixo ou digite o ano no campo.</p>
                  <div className="grid max-h-48 grid-cols-3 gap-1 overflow-y-auto">
                    {Array.from({ length: 101 }, (_, i) => Math.min(9899, Math.max(1, month.getFullYear() - 50)) + i).map((year) =>
                      <Button key={year} type="button" variant={year === month.getFullYear() ? "default" : "ghost"} onClick={() => { const date = new Date(month); date.setFullYear(year); changeMonth(date); setYearsOpen(false); }}>{year}</Button>)}
                  </div>
                </PopoverContent>
              </Popover>
              </div>
            </div>
            <Button type="button" variant="outline" size="icon" className="h-11 w-11 shrink-0" aria-label="Próximo mês" disabled={month.getFullYear() === 9999 && month.getMonth() === 11} onClick={() => changeMonth(addMonths(month, 1))}><ChevronRight className="h-5 w-5" /></Button>
          </div>
          <Calendar mode="single" locale={ptBR} month={month} onMonthChange={changeMonth} selected={selected} showOutsideDays={false} fixedWeeks
            onSelect={(date) => { if (date) { setDraft(format(date, "dd/MM/yyyy")); const first = new Date(date); first.setDate(1); changeMonth(first); } }}
            className="pointer-events-auto w-full p-0" classNames={{ caption: "hidden", month: "w-full space-y-1", head_row: "flex gap-1", head_cell: "flex-1 rounded-md bg-muted py-2 text-muted-foreground text-sm font-semibold", row: "mt-1 flex w-full gap-1", cell: "relative min-w-0 flex-1 p-0 text-center", day: "h-11 w-full rounded-md border border-input p-0 text-base font-medium aria-selected:opacity-100", day_today: "font-bold", day_selected: "border-primary bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground" }}
            labels={{ labelDay: (date) => format(date, "dd/MM/yyyy") }} />
          <p className="text-sm text-muted-foreground" aria-live="polite">{selected ? `Data selecionada: ${format(selected, "dd/MM/yyyy")}` : "Nenhuma data selecionada"}</p>
          <div className="flex flex-wrap justify-end gap-2 border-t pt-3">
            <Button type="button" variant="ghost" onClick={() => setDraft("")}>Limpar</Button>
            <Button type="button" className="h-12 flex-1" variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button type="button" className="h-12 flex-1" disabled={invalid} onClick={() => { onChange(selected ? format(selected, "yyyy-MM-dd") : ""); setOpen(false); }}>Confirmar</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}