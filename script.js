class CierreCaja {
    constructor() {
        this.inicializar();
        this.agregarEventListeners();
    }

    inicializar() {
        this.inputs = document.querySelectorAll('input[type="number"]');
        this.btnLimpiar = document.getElementById('btnLimpiar');
        this.btnImprimir = document.getElementById('btnImprimir');
        this.btnWhatsapp = document.getElementById('btnWhatsapp');
        this.baseCajaInput = document.getElementById('baseCaja');
        this.baseCajaDisplay = document.getElementById('baseCajaDisplay');
        this.totalBilletesElement = document.getElementById('totalBilletes');
        this.totalMonedasElement = document.getElementById('totalMonedas');
        this.granTotalElement = document.getElementById('granTotal');
        this.descuadreElement = document.getElementById('descuadre');
        this.descuadreItem = document.getElementById('descuadreItem');
        this.whatsappNumber = '573024504546';
    }

    agregarEventListeners() {
        // Event listeners para inputs de denominaciones
        document.querySelectorAll('input[id^="billete"], input[id^="moneda"]').forEach(input => {
            input.addEventListener('input', () => {
                this.calcularSubtotal(input);
                this.calcularTotales();
            });
        });

        // Event listener para base de caja
        this.baseCajaInput.addEventListener('input', () => {
            this.actualizarBaseCaja();
            this.calcularTotales();
        });

        this.btnLimpiar.addEventListener('click', () => {
            this.limpiarCampos();
        });

        this.btnImprimir.addEventListener('click', () => {
            window.print();
        });

        this.btnWhatsapp.addEventListener('click', () => {
            this.enviarPorWhatsApp();
        });

        // Calcular valores iniciales
        this.actualizarBaseCaja();
        this.calcularTotales();
    }

    formatearMoneda(valor) {
        return new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(valor);
    }

    calcularSubtotal(input) {
        const cantidad = parseInt(input.value) || 0;
        const valor = parseInt(input.dataset.valor);
        const subtotal = cantidad * valor;
        
        const subtotalElement = input.parentElement.querySelector('.subtotal');
        subtotalElement.textContent = this.formatearMoneda(subtotal);
        
        return subtotal;
    }

    calcularTotalPorTipo(tipo) {
        let total = 0;
        const inputs = document.querySelectorAll(`input[type="number"][id^="${tipo}"]`);
        
        inputs.forEach(input => {
            const cantidad = parseInt(input.value) || 0;
            const valor = parseInt(input.dataset.valor);
            total += cantidad * valor;
        });
        
        return total;
    }

    actualizarBaseCaja() {
        const baseCaja = parseInt(this.baseCajaInput.value) || 0;
        this.baseCajaDisplay.textContent = this.formatearMoneda(baseCaja);
        return baseCaja;
    }

    calcularTotales() {
        const totalBilletes = this.calcularTotalPorTipo('billete');
        const totalMonedas = this.calcularTotalPorTipo('moneda');
        const granTotal = totalBilletes + totalMonedas;
        const baseCaja = parseInt(this.baseCajaInput.value) || 0;
        const descuadre = granTotal - baseCaja;

        this.totalBilletesElement.textContent = this.formatearMoneda(totalBilletes);
        this.totalMonedasElement.textContent = this.formatearMoneda(totalMonedas);
        this.granTotalElement.textContent = this.formatearMoneda(granTotal);

        // Calcular y mostrar descuadre
        this.actualizarDescuadre(descuadre);

        // Agregar animación cuando cambia el gran total
        this.granTotalElement.style.transform = 'scale(1.1)';
        setTimeout(() => {
            this.granTotalElement.style.transform = 'scale(1)';
        }, 200);
    }

    actualizarDescuadre(descuadre) {
        // Limpiar clases anteriores
        this.descuadreItem.classList.remove('positivo', 'negativo', 'cero');
        
        if (descuadre > 0) {
            this.descuadreItem.classList.add('positivo');
            this.descuadreElement.textContent = `+${this.formatearMoneda(descuadre)} (Sobra)`;
        } else if (descuadre < 0) {
            this.descuadreItem.classList.add('negativo');
            this.descuadreElement.textContent = `${this.formatearMoneda(Math.abs(descuadre))} (Falta)`;
        } else {
            this.descuadreItem.classList.add('cero');
            this.descuadreElement.textContent = this.formatearMoneda(0);
        }

        // Agregar animación cuando cambia el descuadre
        this.descuadreElement.style.transform = 'scale(1.1)';
        setTimeout(() => {
            this.descuadreElement.style.transform = 'scale(1)';
        }, 200);
    }

    limpiarCampos() {
        // Limpiar inputs de denominaciones
        document.querySelectorAll('input[id^="billete"], input[id^="moneda"]').forEach(input => {
            input.value = 0;
            const subtotalElement = input.parentElement.querySelector('.subtotal');
            subtotalElement.textContent = this.formatearMoneda(0);
        });
        
        // Mantener base de caja y recalcular
        this.actualizarBaseCaja();
        this.calcularTotales();
        
        // Efecto visual de limpieza
        document.querySelectorAll('input[id^="billete"], input[id^="moneda"]').forEach((input, index) => {
            setTimeout(() => {
                input.style.backgroundColor = '#fff3cd';
                setTimeout(() => {
                    input.style.backgroundColor = '';
                }, 300);
            }, index * 50);
        });
    }

    // Método para exportar datos (opcional)
    exportarDatos() {
        const baseCaja = parseInt(this.baseCajaInput.value) || 0;
        const totalBilletes = this.calcularTotalPorTipo('billete');
        const totalMonedas = this.calcularTotalPorTipo('moneda');
        const granTotal = totalBilletes + totalMonedas;
        const descuadre = granTotal - baseCaja;

        const datos = {
            baseCaja: baseCaja,
            billetes: {},
            monedas: {},
            fecha: new Date().toLocaleDateString('es-CO'),
            hora: new Date().toLocaleTimeString('es-CO'),
            totales: {
                billetes: totalBilletes,
                monedas: totalMonedas,
                granTotal: granTotal,
                descuadre: descuadre
            }
        };

        // Recopilar datos de billetes
        document.querySelectorAll('input[id^="billete"]').forEach(input => {
            const nombre = input.id.replace('billete', '');
            const cantidad = parseInt(input.value) || 0;
            const valor = parseInt(input.dataset.valor);
            datos.billetes[valor] = cantidad;
        });

        // Recopilar datos de monedas
        document.querySelectorAll('input[id^="moneda"]').forEach(input => {
            const nombre = input.id.replace('moneda', '');
            const cantidad = parseInt(input.value) || 0;
            const valor = parseInt(input.dataset.valor);
            datos.monedas[valor] = cantidad;
        });

        return datos;
    }

    // Método para guardar en localStorage (opcional)
    guardarEnLocalStorage() {
        const datos = this.exportarDatos();
        localStorage.setItem('cierreCaja', JSON.stringify(datos));
        console.log('Datos guardados en localStorage:', datos);
    }

    // Método para cargar desde localStorage (opcional)
    cargarDesdeLocalStorage() {
        const datosGuardados = localStorage.getItem('cierreCaja');
        if (datosGuardados) {
            const datos = JSON.parse(datosGuardados);
            
            // Cargar billetes
            Object.keys(datos.billetes).forEach(valor => {
                const input = document.querySelector(`input[data-valor="${valor}"]`);
                if (input) {
                    input.value = datos.billetes[valor];
                    this.calcularSubtotal(input);
                }
            });
            
            // Cargar monedas
            Object.keys(datos.monedas).forEach(valor => {
                const input = document.querySelector(`input[data-valor="${valor}"]`);
                if (input) {
                    input.value = datos.monedas[valor];
                    this.calcularSubtotal(input);
                }
            });
            
            this.calcularTotales();
            return true;
        }
        return false;
    }

    generarMensajeWhatsApp() {
        const datos = this.exportarDatos();
        const fecha = new Date().toLocaleDateString('es-CO');
        const hora = new Date().toLocaleTimeString('es-CO');
        
        let mensaje = `🍦 *CIERRE DE CAJA - HELADERÍA VALERIA* 🍦\n\n`;
        mensaje += `📅 Fecha: ${fecha}\n`;
        mensaje += `🕒 Hora: ${hora}\n\n`;
        
        mensaje += `💰 *DETALLE DE EFECTIVO*\n\n`;
        mensaje += `💵 Base de Caja: ${this.formatearMoneda(datos.baseCaja)}\n\n`;
        
        // Billetes
        mensaje += `🪙 *BILLETES*\n`;
        if (Object.keys(datos.billetes).length > 0) {
            Object.entries(datos.billetes).sort((a, b) => b[0] - a[0]).forEach(([valor, cantidad]) => {
                if (cantidad > 0) {
                    mensaje += `   $${parseInt(valor).toLocaleString('es-CO')} x ${cantidad} = ${this.formatearMoneda(cantidad * parseInt(valor))}\n`;
                }
            });
        } else {
            mensaje += `   No hay billetes registrados\n`;
        }
        mensaje += `   📊 Total Billetes: ${this.formatearMoneda(datos.totales.billetes)}\n\n`;
        
        // Monedas
        mensaje += `🪙 *MONEDAS*\n`;
        if (Object.keys(datos.monedas).length > 0) {
            Object.entries(datos.monedas).sort((a, b) => b[0] - a[0]).forEach(([valor, cantidad]) => {
                if (cantidad > 0) {
                    mensaje += `   $${parseInt(valor).toLocaleString('es-CO')} x ${cantidad} = ${this.formatearMoneda(cantidad * parseInt(valor))}\n`;
                }
            });
        } else {
            mensaje += `   No hay monedas registradas\n`;
        }
        mensaje += `   📊 Total Monedas: ${this.formatearMoneda(datos.totales.monedas)}\n\n`;
        
        // Resumen
        mensaje += `📈 *RESUMEN FINAL*\n`;
        mensaje += `💵 Gran Total: ${this.formatearMoneda(datos.totales.granTotal)}\n`;
        mensaje += `💰 Base de Caja: ${this.formatearMoneda(datos.baseCaja)}\n`;
        
        if (datos.totales.descuadre > 0) {
            mensaje += `✅ Descuadre: +${this.formatearMoneda(datos.totales.descuadre)} (SOBRA)\n`;
        } else if (datos.totales.descuadre < 0) {
            mensaje += `❌ Descuadre: ${this.formatearMoneda(Math.abs(datos.totales.descuadre))} (FALTA)\n`;
        } else {
            mensaje += `✅ Descuadre: ${this.formatearMoneda(0)} (PERFECTO)\n`;
        }
        
        mensaje += `\n🍨 *Gracias por usar el sistema de cierre de caja!* 🍨`;
        
        return mensaje;
    }

    async enviarPorWhatsApp() {
        // Primero actualizar todos los cálculos
        this.actualizarBaseCaja();
        this.calcularTotales();
        
        // Mostrar indicador de carga
        this.btnWhatsapp.textContent = 'Generando...';
        this.btnWhatsapp.disabled = true;
        
        try {
            // Generar imagen del reporte
            const imagenBase64 = await this.generarImagenReporte();
            
            // Enviar por WhatsApp
            this.enviarImagenPorWhatsApp(imagenBase64);
            
        } catch (error) {
            console.error('Error al generar imagen:', error);
            // Fallback a mensaje de texto
            this.enviarMensajeTextoFallback();
        } finally {
            // Restaurar botón
            setTimeout(() => {
                this.btnWhatsapp.textContent = 'Enviar a WhatsApp';
                this.btnWhatsapp.disabled = false;
            }, 2000);
        }
    }

    async generarImagenReporte() {
        // Crear contenedor temporal para el reporte
        const reporteContainer = document.createElement('div');
        reporteContainer.style.cssText = `
            position: fixed;
            top: -9999px;
            left: -9999px;
            width: 800px;
            background: white;
            padding: 40px;
            font-family: Arial, sans-serif;
            border-radius: 10px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
        `;
        
        // Generar contenido HTML del reporte
        const datos = this.exportarDatos();
        const fecha = new Date().toLocaleDateString('es-CO');
        const hora = new Date().toLocaleTimeString('es-CO');
        
        reporteContainer.innerHTML = `
            <div style="text-align: center; margin-bottom: 30px; border-bottom: 3px solid #25D366; padding-bottom: 20px;">
                <h1 style="color: #25D366; margin: 0; font-size: 28px;">🍦 HELADERÍA VALERIA 🍦</h1>
                <h2 style="color: #666; margin: 10px 0; font-size: 20px;">CIERRE DE CAJA</h2>
                <p style="color: #888; margin: 5px 0;">📅 ${fecha} | 🕒 ${hora}</p>
            </div>
            
            <div style="margin-bottom: 30px;">
                <div style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
                    <h3 style="margin: 0; font-size: 18px;">💰 BASE DE CAJA</h3>
                    <p style="margin: 5px 0 0 0; font-size: 24px; font-weight: bold;">${this.formatearMoneda(datos.baseCaja)}</p>
                </div>
            </div>
            
            <div style="margin-bottom: 20px;">
                <h3 style="color: #25D366; border-bottom: 2px solid #25D366; padding-bottom: 5px;">🪙 BILLETES</h3>
                ${this.generarHTMLBilletes(datos.billetes)}
            </div>
            
            <div style="margin-bottom: 20px;">
                <h3 style="color: #25D366; border-bottom: 2px solid #25D366; padding-bottom: 5px;">🪙 MONEDAS</h3>
                ${this.generarHTMLMonedas(datos.monedas)}
            </div>
            
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 8px; margin-top: 30px;">
                <h3 style="margin: 0 0 15px 0; text-align: center; font-size: 20px;">📈 RESUMEN FINAL</h3>
                <div style="display: grid; gap: 10px;">
                    <div style="display: flex; justify-content: space-between; font-size: 16px;">
                        <span>Total Billetes:</span>
                        <strong>${this.formatearMoneda(datos.totales.billetes)}</strong>
                    </div>
                    <div style="display: flex; justify-content: space-between; font-size: 16px;">
                        <span>Total Monedas:</span>
                        <strong>${this.formatearMoneda(datos.totales.monedas)}</strong>
                    </div>
                    <div style="display: flex; justify-content: space-between; font-size: 18px; border-top: 2px solid white; padding-top: 10px;">
                        <span>💵 Gran Total:</span>
                        <strong>${this.formatearMoneda(datos.totales.granTotal)}</strong>
                    </div>
                    <div style="display: flex; justify-content: space-between; font-size: 16px; margin-top: 10px;">
                        <span>💰 Base de Caja:</span>
                        <strong>${this.formatearMoneda(datos.baseCaja)}</strong>
                    </div>
                    <div style="display: flex; justify-content: space-between; font-size: 18px; font-weight: bold; padding: 10px; background: rgba(255,255,255,0.2); border-radius: 5px;">
                        <span>${datos.totales.descuadre > 0 ? '✅ SOBRA' : datos.totales.descuadre < 0 ? '❌ FALTA' : '✅ PERFECTO'}:</span>
                        <strong>${this.formatearMoneda(Math.abs(datos.totales.descuadre))}</strong>
                    </div>
                </div>
            </div>
            
            <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 2px solid #ddd;">
                <p style="color: #888; margin: 0; font-size: 14px;">🍨 Gracias por usar el sistema de cierre de caja 🍨</p>
            </div>
        `;
        
        // Agregar al DOM temporalmente
        document.body.appendChild(reporteContainer);
        
        try {
            // Generar imagen con html2canvas
            const canvas = await html2canvas(reporteContainer, {
                scale: 2,
                backgroundColor: '#ffffff',
                logging: false,
                useCORS: true,
                allowTaint: true
            });
            
            // Convertir a base64
            const imagenBase64 = canvas.toDataURL('image/png');
            
            // Limpiar DOM
            document.body.removeChild(reporteContainer);
            
            return imagenBase64;
            
        } catch (error) {
            // Limpiar DOM en caso de error
            if (document.body.contains(reporteContainer)) {
                document.body.removeChild(reporteContainer);
            }
            throw error;
        }
    }

    generarHTMLBilletes(billetes) {
        let html = '<div style="background: #f8f9fa; padding: 15px; border-radius: 8px;">';
        
        if (Object.keys(billetes).length > 0) {
            Object.entries(billetes).sort((a, b) => b[0] - a[0]).forEach(([valor, cantidad]) => {
                if (cantidad > 0) {
                    const subtotal = cantidad * parseInt(valor);
                    html += `
                        <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #dee2e6;">
                            <span>$${parseInt(valor).toLocaleString('es-CO')} x ${cantidad}:</span>
                            <strong>${this.formatearMoneda(subtotal)}</strong>
                        </div>
                    `;
                }
            });
        } else {
            html += '<p style="margin: 0; color: #6c757d;">No hay billetes registrados</p>';
        }
        
        html += '</div>';
        return html;
    }

    generarHTMLMonedas(monedas) {
        let html = '<div style="background: #f8f9fa; padding: 15px; border-radius: 8px;">';
        
        if (Object.keys(monedas).length > 0) {
            Object.entries(monedas).sort((a, b) => b[0] - a[0]).forEach(([valor, cantidad]) => {
                if (cantidad > 0) {
                    const subtotal = cantidad * parseInt(valor);
                    html += `
                        <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #dee2e6;">
                            <span>$${parseInt(valor).toLocaleString('es-CO')} x ${cantidad}:</span>
                            <strong>${this.formatearMoneda(subtotal)}</strong>
                        </div>
                    `;
                }
            });
        } else {
            html += '<p style="margin: 0; color: #6c757d;">No hay monedas registradas</p>';
        }
        
        html += '</div>';
        return html;
    }

    async enviarImagenPorWhatsApp(imagenBase64) {
        try {
            // Convertir imagen base64 a blob
            const response = await fetch(imagenBase64);
            const blob = await response.blob();
            
            // Crear archivo
            const archivo = new File([blob], 'cierre-caja-heladeria.png', { type: 'image/png' });
            
            // Generar mensaje
            const mensaje = this.generarMensajeSimple();
            const mensajeCodificado = encodeURIComponent(mensaje);
            
            // Crear URL de WhatsApp
            const url = `https://wa.me/${this.whatsappNumber}?text=${mensajeCodificado}`;
            
            // Abrir WhatsApp
            window.open(url, '_blank');
            
            // Intentar compartir la imagen (si el navegador lo soporta)
            if (navigator.share && navigator.canShare) {
                try {
                    await navigator.share({
                        title: 'Cierre de Caja - Heladería Valeria',
                        text: mensaje,
                        files: [archivo]
                    });
                } catch (shareError) {
                    console.log('Error al compartir archivo, usando solo mensaje:', shareError);
                }
            }
            
        } catch (error) {
            console.error('Error al enviar imagen:', error);
            throw error;
        }
    }

    generarMensajeSimple() {
        const datos = this.exportarDatos();
        const fecha = new Date().toLocaleDateString('es-CO');
        
        let mensaje = `🍦 *CIERRE DE CAJA - HELADERÍA VALERIA*\n\n`;
        mensaje += `📅 Fecha: ${fecha}\n\n`;
        mensaje += `💰 Base: ${this.formatearMoneda(datos.baseCaja)}\n`;
        mensaje += `💵 Total: ${this.formatearMoneda(datos.totales.granTotal)}\n`;
        
        if (datos.totales.descuadre > 0) {
            mensaje += `✅ Descuadre: +${this.formatearMoneda(datos.totales.descuadre)} (SOBRA)\n`;
        } else if (datos.totales.descuadre < 0) {
            mensaje += `❌ Descuadre: ${this.formatearMoneda(Math.abs(datos.totales.descuadre))} (FALTA)\n`;
        } else {
            mensaje += `✅ Descuadre: ${this.formatearMoneda(0)} (PERFECTO)\n`;
        }
        
        mensaje += `\n📄 *Se adjunta imagen con el reporte completo*`;
        
        return mensaje;
    }

    enviarMensajeTextoFallback() {
        const mensaje = this.generarMensajeWhatsApp();
        const mensajeCodificado = encodeURIComponent(mensaje);
        const url = `https://wa.me/${this.whatsappNumber}?text=${mensajeCodificado}`;
        window.open(url, '_blank');
    }
}

// Inicializar la aplicación cuando el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', () => {
    const cierreCaja = new CierreCaja();
    
    // Opcional: cargar datos guardados al iniciar
    // cierreCaja.cargarDesdeLocalStorage();
    
    // Opcional: guardar automáticamente cuando cambia algún valor
    document.querySelectorAll('input[type="number"]').forEach(input => {
        input.addEventListener('change', () => {
            // cierreCaja.guardarEnLocalStorage();
        });
    });

    // Agregar atajos de teclado
    document.addEventListener('keydown', (e) => {
        // Ctrl+L para limpiar
        if (e.ctrlKey && e.key === 'l') {
            e.preventDefault();
            cierreCaja.limpiarCampos();
        }
        // Ctrl+P para imprimir
        if (e.ctrlKey && e.key === 'p') {
            e.preventDefault();
            window.print();
        }
    });

    console.log('Sistema de Cierre de Caja iniciado correctamente');
});

// Exportar la clase para uso global si se necesita
window.CierreCaja = CierreCaja;