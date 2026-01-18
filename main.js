$(document).ready(function () {
    // --- LÓGICA GLOBAL: Inicialización ---
    if (!localStorage.getItem('saldo')) localStorage.setItem('saldo', '250000');
    
    // Función para formatear moneda CLP/ARG de forma consistente
    const fmt = (num) => parseFloat(num).toLocaleString('es-AR', { minimumFractionDigits: 2 });

    // Función auxiliar para registrar movimientos
    function registrarMov(tipo, monto, categoria, clase) {
        let movs = JSON.parse(localStorage.getItem('movimientos')) || [];
        movs.unshift({ 
            tipo, 
            monto: fmt(monto), 
            categoria, 
            clase, 
            fecha: new Date().toLocaleString() 
        });
        localStorage.setItem('movimientos', JSON.stringify(movs));
    }

    // --- 1. LOGIN ---
    $('#loginForm').on('submit', function (e) {
        e.preventDefault();
        const email = $('#email').val();
        const pass = $('#password').val();

        if (email === "admin@wallet.com" && pass === "1234") {
            $('#alert-login').html('<div class="alert alert-success">¡Bienvenido! Redirigiendo...</div>');
            setTimeout(() => { window.location.href = 'menu.html'; }, 1200);
        } else {
            $('#alert-login').html('<div class="alert alert-danger">Credenciales incorrectas.</div>');
        }
    });

    // --- 2. MENU PRINCIPAL ---
    if ($('#saldoDisplay').length) {
        $('#saldoDisplay').text(fmt(localStorage.getItem('saldo')));
        
        $('#btnDep, #btnEnv, #btnMov').click(function () {
            const id = $(this).attr('id');
            const pag = id === 'btnDep' ? 'deposit.html' : (id === 'btnEnv' ? 'sendmoney.html' : 'transactions.html');
            window.location.href = pag;
        });
    }

    // --- 3. DEPÓSITO ---
    if ($('#depositForm').length) {
        // Mostrar saldo previo con formato
        $('#saldoPrevio').text('$' + fmt(localStorage.getItem('saldo')));
        
        $('#depositForm').submit(function (e) {
            e.preventDefault();
            const monto = parseFloat($('#montoDep').val());
            
            if (monto > 0) {
                let saldoActual = parseFloat(localStorage.getItem('saldo'));
                let nuevoSaldo = saldoActual + monto;
                
                localStorage.setItem('saldo', nuevoSaldo);
                registrarMov('Carga de Saldo', monto, 'depósito', 'text-success');
                
                $('#alert-container').html('<div class="alert alert-success">¡Depósito exitoso!</div>');
                $('#confirmacionMonto').text("Has acreditado: $" + fmt(monto));
                
                setTimeout(() => { window.location.href = 'menu.html'; }, 2000);
            } else {
                alert("Ingresa un monto válido.");
            }
        });
    }

    // --- 4. ENVIAR DINERO ---
    if ($('#listaContactos').length) {
        // Buscador de contactos en tiempo real
        $('#busqueda').on('keyup', function() {
            let valor = $(this).val().toLowerCase();
            $("#listaContactos .contacto").filter(function() {
                $(this).toggle($(this).text().toLowerCase().indexOf(valor) > -1);
            });
        });

        // Formulario de nuevo contacto
        $('#btnAbrirForm').click(() => $('#formNuevoContacto').slideToggle());
        $('#btnCancelarC').click(() => $('#formNuevoContacto').slideUp());

        $('#btnGuardarC').click(function() {
            if ($('#nomC').val() === "" || $('#cbuC').val().length < 10) {
                alert("Por favor, completa los datos correctamente.");
            } else {
                alert("Contacto guardado en tu agenda.");
                $('#formNuevoContacto').slideUp();
                $('#nomC, #cbuC').val('');
            }
        });

        // Selección de contacto
        $('.contacto').click(function() {
            $('.contacto').removeClass('active bg-primary text-white');
            $(this).addClass('active bg-primary text-white');
            $('#msjFinal').hide();
            $('#montoEnviar').val(''); 
            $('#areaEnviar').fadeIn(); 
        });

        // Confirmación de envío
        $('#btnConfirmarEnvio').click(function() {
            let saldoDisponible = parseFloat(localStorage.getItem('saldo'));
            let montoAEnviar = parseFloat($('#montoEnviar').val());

            if (isNaN(montoAEnviar) || montoAEnviar <= 0) {
                alert("Ingresa un monto válido.");
                return;
            }

            if (saldoDisponible >= montoAEnviar) {
                if (confirm(`¿Confirmas enviar $${fmt(montoAEnviar)}?`)) {
                    let nuevoSaldo = saldoDisponible - montoAEnviar;
                    localStorage.setItem('saldo', nuevoSaldo);

                    registrarMov('Transferencia Enviada', montoAEnviar, 'transferencia', 'text-danger');

                    $('#msjFinal').removeClass('alert-danger').addClass('alert-success')
                                 .text(`¡Éxito! Transferencia realizada.`)
                                 .fadeIn();
                    
                    $('#areaEnviar').fadeOut();
                    setTimeout(() => { window.location.href = 'menu.html'; }, 2000);
                }
            } else {
                $('#msjFinal').removeClass('alert-success').addClass('alert-danger')
                             .text("Saldo insuficiente.")
                             .fadeIn();
            }
        });
    }

    // --- 5. HISTORIAL DE MOVIMIENTOS ---
    if ($('#listaMovimientos').length) {
        function filtrarMovimientos(filtro) {
            const movs = JSON.parse(localStorage.getItem('movimientos')) || [];
            const lista = $('#listaMovimientos').empty();
            
            const filtrados = filtro === 'todos' ? movs : movs.filter(m => m.categoria === filtro);
            
            if(filtrados.length === 0) {
                lista.append('<p class="text-center p-4 text-muted">Sin movimientos registrados.</p>');
                return;
            }

            filtrados.forEach(m => {
                lista.append(`
                    <div class="list-group-item d-flex justify-content-between align-items-center bg-transparent border-secondary py-3">
                        <div>
                            <h6 class="mb-0 text-info">${m.tipo}</h6>
                            <small class="text-muted" style="font-size: 0.75rem;">${m.fecha}</small>
                        </div>
                        <span class="${m.clase} fw-bold">$${m.monto}</span>
                    </div>`);
            });
        }

        $('#filtroTipo').on('change', function() {
            filtrarMovimientos($(this).val());
        });

        filtrarMovimientos('todos');
    }
});