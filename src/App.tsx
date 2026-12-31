import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";

import Index from "./pages/Index";
import SelectClient from "./pages/SelectClient";
import Pin from "./pages/Pin";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import NotFound from "./pages/NotFound";
import Admin from "./pages/Admin";
import AdminProdutos from "./pages/admin/AdminProdutos";
import AdminEstoque from "./pages/admin/AdminEstoque";
import AdminPromocoes from "./pages/admin/AdminPromocoes";
import AdminCompras from "./pages/admin/AdminCompras";
import AdminClientes from "./pages/admin/AdminClientes";
import AdminTelaDescanso from "./pages/admin/AdminTelaDescanso";
import AdminPrateleirasEstoque from "./pages/admin/AdminPrateleirasEstoque";
import AdminHistoricoConferencias from "./pages/admin/AdminHistoricoConferencias";
import AdminConfiguracoes from "./pages/admin/AdminConfiguracoes";
import AdminCadernetas from "./pages/admin/AdminCadernetas";
import AdminCadernetaDetalhe from "./pages/admin/AdminCadernetaDetalhe";
import AdminCadernetaV2 from "./pages/admin/AdminCadernetaV2";
import AdminCadernetaV3 from "./pages/admin/AdminCadernetaV3";
import AdminPreviaMigracaoV3 from "./pages/admin/AdminPreviaMigracaoV3";
import AdminCodigosTres from "./pages/admin/AdminCodigosTres";
import AdminAoVivo from "./pages/admin/AdminAoVivo";
import AdminLancarCompra from "./pages/admin/AdminLancarCompra";
import { TelaDescanso } from "./components/TelaDescanso";
import { useIdleTimer } from "./hooks/useIdleTimer";
import { useConfigInatividadeStore } from "./stores/configInatividadeStore";
import { useCheckout } from "./hooks/useCheckout";
import { useIdleStore } from "./stores/idleStore";

import AreaClienteSelect from "@/pages/AreaClienteSelect";
import AreaCliente from "@/pages/AreaCliente";
import AreaClienteV2 from "@/pages/AreaClienteV2";
import AreaClienteV3 from "@/pages/AreaClienteV3";
import HistoricoComprasCliente from "@/pages/HistoricoComprasCliente";
import { useConfigRealtime } from "@/hooks/useConfigRealtime";

const queryClient = new QueryClient();

const AppContent = () => {
  // Inicializa store de config globalmente (beep, pagamentos)
  useConfigRealtime();
  const location = useLocation();
  const navigate = useNavigate();

  const isAdminRoute = location.pathname.startsWith("/admin");
  const tempoIdleGeral = useConfigInatividadeStore(s => s.tempo_idle_home_seg);
  const setIdleEnabled = useIdleStore(s => s.setIdleEnabled);

  const resetCheckout = useCheckout(s => s.reset);
  const getHomePath = useCheckout(s => s.getHomePath);
  const setTabletId = useCheckout(s => s.setTabletId);
  const setMercadinhoAtualId = useCheckout(s => s.setMercadinhoAtualId);

  // Desabilitar idle no admin
  useEffect(() => {
    if (isAdminRoute) {
      setIdleEnabled(false);
    } else {
      setIdleEnabled(true);
    }
    return () => {
      setIdleEnabled(true);
    };
  }, [isAdminRoute, setIdleEnabled]);

  // toda vez que a URL tiver tablet_id, salva no store
  useEffect(() => {
    const sp = new URLSearchParams(location.search);
    const t = sp.get("tablet_id");

    if (t) {
      setTabletId(t);
      if (t === "1") setMercadinhoAtualId(1);
      if (t === "2") setMercadinhoAtualId(2);
    }
  }, [location.search, setTabletId, setMercadinhoAtualId]);

  useIdleTimer({
    timeoutSeconds: tempoIdleGeral,
    enabled: !isAdminRoute && tempoIdleGeral > 0,
    onIdle: () => {
      console.log('[App] Idle global - limpando carrinho e voltando para home');
      resetCheckout();
      // ✅ Voltar pra home preservando tablet_id
      navigate(getHomePath());
    }
  });

  return (
    <>
      <TelaDescanso />
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/select-client" element={<SelectClient />} />
        <Route path="/pin" element={<Pin />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />

        <Route path="/area-cliente" element={<AreaClienteSelect />} />
        <Route path="/area-cliente/:clienteId" element={<AreaClienteV3 />} />
        <Route path="/area-cliente/:clienteId/historico" element={<HistoricoComprasCliente />} />
        <Route path="/area-cliente-v1/:clienteId" element={<AreaCliente />} />
        <Route path="/area-cliente-v2/:clienteId" element={<AreaClienteV2 />} />

        <Route path="/admin" element={<Admin />} />
        <Route path="/admin/produtos" element={<AdminProdutos />} />
        <Route path="/admin/prateleiras-estoque" element={<AdminPrateleirasEstoque />} />
        <Route path="/admin/conferencias" element={<AdminHistoricoConferencias />} />
        <Route path="/admin/estoque" element={<AdminEstoque />} />
        <Route path="/admin/promocoes" element={<AdminPromocoes />} />
        <Route path="/admin/compras" element={<AdminCompras />} />
        <Route path="/admin/clientes" element={<AdminClientes />} />
        <Route path="/admin/tela-descanso" element={<AdminTelaDescanso />} />
        <Route path="/admin/configuracoes" element={<AdminConfiguracoes />} />
        <Route path="/admin/cadernetas" element={<AdminCadernetas />} />
        <Route path="/admin/cadernetas/:clienteId" element={<AdminCadernetaDetalhe />} />
        <Route path="/admin/cadernetas-v2/:clienteId" element={<AdminCadernetaV2 />} />
        <Route path="/admin/cadernetas-v3/:clienteId" element={<AdminCadernetaV3 />} />
        <Route path="/admin/previa-migracao-v3" element={<AdminPreviaMigracaoV3 />} />
        <Route path="/admin/codigos-tres" element={<AdminCodigosTres />} />
        <Route path="/admin/ao-vivo" element={<AdminAoVivo />} />
        <Route path="/admin/lancar-compra" element={<AdminLancarCompra />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
};

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AppContent />
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
