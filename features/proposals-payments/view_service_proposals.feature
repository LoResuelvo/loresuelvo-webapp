Feature: US-54 Visualizar propuestas de servicio
  Como usuario
  Quiero ver mis propuestas de servicio
  Para revisar sus condiciones y acceder al chat

  Scenario: 01-VPS Visualizar tarjeta de propuesta con datos del prestador
    Given que estoy en la vista de propuestas como consumidor con una propuesta pendiente del prestador "Juan Gómez" con rubro "Plomería"
    When visualizo la lista de propuestas de servicio
    Then veo una tarjeta con el nombre "Juan Gómez", el rubro "Plomería" y su foto de perfil
    And la tarjeta muestra el monto "$ 15.000,50"
    And la tarjeta muestra la fecha "05/07/2026"
    And la tarjeta muestra la descripción de la propuesta
    And la tarjeta muestra el estado "Falta pagar la seña" en color amarillo

  Scenario: 02-VPS Visualizar tarjeta de propuesta con datos del consumidor
    Given que estoy en la vista de propuestas como prestador con una propuesta pendiente para "Ana Pérez"
    When selecciono la pestaña "Propuestas"
    Then veo una tarjeta con el nombre "Ana Pérez" sin rubro visible
    And el nombre se centra verticalmente respecto al avatar

  Scenario: 03-VPS Ubicar cada propuesta según el momento del trabajo
    Given que estoy en mis servicios como consumidor con una propuesta pendiente, una aceptada y una rechazada
    When visualizo la lista de propuestas de servicio
    Then veo la propuesta "Instalación de termotanque" en "Propuestas" con el estado "Falta pagar la seña"
    And veo la propuesta "Recarga de gas del split" en "Agenda" con el estado "Aceptada"
    And veo la propuesta "Pintura del living" en "Historial" con el estado "Rechazada"

  Scenario: 04-VPS Prestador ve propuestas aceptadas en Trabajos Agendados
    Given que ingreso a la HomePage como prestador con propuestas aceptadas
    When se carga la pantalla principal
    Then visualizo la sección "Trabajos Agendados"
    And visualizo una lista de trabajos agendados
    And no se muestran propuestas pendientes ni rechazadas en esa sección

  Scenario: 05-VPS Consumidor ve propuestas pendientes y aceptadas en su inicio
    Given que ingreso a la HomePage como consumidor con propuestas pendientes y aceptadas
    When se carga la pantalla principal
    Then visualizo la sección "Propuestas pendientes"
    And visualizo la sección "Servicios próximos"

  Scenario: 06-VPS Visualizar el listado con pestañas por momento del trabajo
    Given que estoy en la vista histórica de propuestas como prestador
    When visualizo la lista de propuestas de servicio
    Then veo las pestañas "Propuestas", "Agenda", "Por cerrar" y "Historial"
    And las propuestas pendientes se muestran ordenadas de la más reciente a la más antigua

  Scenario: 07-VPS Ver los trabajos confirmados en la agenda
    Given que estoy en mis trabajos como prestador con trabajos en distintas etapas
    When selecciono la pestaña "Agenda"
    Then veo el trabajo de "Lucía Torres" en el grupo "Esta semana"
    And solo veo trabajos en la etapa "Agendado"

  Scenario: 08-VPS Mostrar estado vacío cuando no hay propuestas
    Given que estoy en la vista histórica de propuestas como consumidor sin propuestas
    When visualizo la lista de propuestas de servicio
    Then visualizo el mensaje "No tenés propuestas de servicio"

  Scenario: 09-VPS Ver resumen de propuesta en el chat
    Given que estoy en el chat del prestador con una propuesta de servicio asociada
    When visualizo el panel de la propuesta en el chat
    Then veo los datos de la propuesta incluyendo monto, fecha, descripción y estado

  Scenario: 10-VPS Navegar al chat desde la tarjeta de propuesta
    Given que estoy en la vista histórica de propuestas como consumidor con una propuesta
    When hago clic en la tarjeta de la propuesta para ver el detalle
    And hago clic en el botón "Ver conversación"
    Then se abre el chat asociado a esa propuesta

  Scenario: 11-VPS Redirigir a la página de inicio si la sesión no es válida
    Given que no tengo una sesión válida
    When intento acceder a mis propuestas de servicio
    Then soy redirigido a la página de inicio

  Scenario: 12-VPS Buscar trabajos por cliente o descripción
    Given que estoy en mis trabajos como prestador con trabajos en distintas etapas
    When busco "enchufe" en mis trabajos
    Then solo veo el trabajo de "Martín Ruiz"

  Scenario: 13-VPS Informar que la búsqueda no encontró trabajos
    Given que estoy en mis trabajos como prestador con trabajos en distintas etapas
    When busco "pileta de natación" en mis trabajos
    Then veo que no hay resultados para "pileta de natación"

  Scenario: 14-VPS Abrir en lo que falta cerrar
    Given que estoy en mis trabajos como prestador con trabajos en distintas etapas
    When visualizo la lista de propuestas de servicio
    Then la pestaña "Por cerrar" está abierta y marca 1 trabajo pendiente de mi parte
    And veo el trabajo de "Martín Ruiz" en el grupo "Para informar"
    And veo el trabajo de "Carla Díaz" en el grupo "Esperando el pago del cliente"

  Scenario: 15-VPS Ver cuánto avanzó cada trabajo
    Given que estoy en mis trabajos como prestador con trabajos en distintas etapas
    When selecciono la pestaña "Por cerrar"
    Then el trabajo de "Martín Ruiz" está en el paso "Trabajo"
    And el trabajo de "Carla Díaz" está en el paso "Saldo"

  Scenario: 16-VPS Marcar los trabajos con un reclamo abierto
    Given que estoy en mis trabajos como prestador con un trabajo que tiene un reclamo abierto
    When selecciono la pestaña "Por cerrar"
    Then veo el trabajo de "Carla Díaz" marcado "Con reclamo"

  Scenario: 17-VPS Informar la finalización desde la fila del trabajo
    Given que estoy en mis trabajos como prestador con trabajos en distintas etapas
    When elijo "Informar finalización" en la tarjeta del trabajo de "Martín Ruiz"
    Then se abre el formulario de reporte de finalización

  Scenario: 18-VPS Pagar el saldo desde la fila del trabajo
    Given que estoy en mis servicios como consumidor con un trabajo con saldo a pagar
    When elijo "Pagar saldo" en la tarjeta del trabajo de "Carla Díaz"
    Then se abre el detalle de la orden de trabajo

  Scenario: 19-VPS Ver un trabajo pagado en su ficha
    Given que estoy en mis trabajos como prestador con trabajos en distintas etapas
    When abro el detalle del trabajo de "Sofía Paz"
    Then se abre la ficha del trabajo con "Sofía"
    And veo que el cliente ya pagó el saldo

  Scenario: 20-VPS Ver el historial agrupado por mes
    Given que estoy en mis trabajos como prestador con trabajos en distintas etapas
    When selecciono la pestaña "Historial"
    Then veo los trabajos cerrados agrupados por mes
    And veo el trabajo de "Sofía Paz" con el estado "Cobrado"

  Scenario: 21-VPS Ver dónde es el trabajo y qué pidió el cliente
    Given que estoy en mis trabajos como prestador con trabajos en distintas etapas
    When abro el detalle del trabajo de "Lucía Torres"
    Then veo que el trabajo es en "Avenida Corrientes 4320" con un enlace para llegar
    And al abrir el pedido original veo "El split no enfría"
