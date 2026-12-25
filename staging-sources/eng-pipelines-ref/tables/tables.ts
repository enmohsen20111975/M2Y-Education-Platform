import type { ReferenceTable } from '../types';

export const protectionClassesTable: ReferenceTable = {
    id: 'ipIkNemaClasses',
    title: 'IP, IK, and NEMA Protection Classes',
    description: 'A reference guide for Ingress Protection (IP), Impact Protection (IK), and NEMA enclosure type ratings.',
    headers: [
        { content: 'Code / Type', colspan: 2 },
        { content: 'Description (Protection Against)' },
    ],
    rows: [
        [{ content: 'IP Ratings (IEC 60529)', colspan: 3, className: 'font-bold text-center bg-slate-100' }],
        [{ content: 'First Digit', className: 'font-semibold' }, { content: 'Solids', className: 'font-semibold' }, { content: 'Effective against objects of size:' }],
        ['IP0X', { content: 'No protection', rowspan: 1 }, 'No protection against contact and ingress of objects.'],
        ['IP1X', { content: 'Protected against solid objects >50 mm', rowspan: 1 }, '> 50 mm (e.g., accidental touch by hands).'],
        ['IP2X', { content: 'Protected against solid objects >12.5 mm', rowspan: 1 }, '> 12.5 mm (e.g., fingers).'],
        ['IP3X', { content: 'Protected against solid objects >2.5 mm', rowspan: 1 }, '> 2.5 mm (e.g., tools, thick wires).'],
        ['IP4X', { content: 'Protected against solid objects >1 mm', rowspan: 1 }, '> 1 mm (e.g., most wires, screws).'],
        ['IP5X', { content: 'Dust protected', rowspan: 1 }, 'Ingress of dust is not entirely prevented, but does not interfere with operation.'],
        ['IP6X', { content: 'Dust tight', rowspan: 1 }, 'No ingress of dust; complete protection.'],
        [{ content: 'Second Digit', className: 'font-semibold' }, { content: 'Liquids', className: 'font-semibold' }, { content: 'Effective against:' }],
        ['IPX0', { content: 'No protection', rowspan: 1 }, 'No protection.'],
        ['IPX1', { content: 'Dripping water', rowspan: 1 }, 'Vertically falling drops.'],
        ['IPX2', { content: 'Dripping water when tilted up to 15°', rowspan: 1 }, 'Vertically falling drops when enclosure is tilted up to 15°.'],
        ['IPX3', { content: 'Spraying water', rowspan: 1 }, 'Water sprayed at an angle up to 60° from vertical.'],
        ['IPX4', { content: 'Splashing of water', rowspan: 1 }, 'Water splashing from any direction.'],
        ['IPX5', { content: 'Water jets', rowspan: 1 }, 'Water projected by a nozzle (6.3mm) from any direction.'],
        ['IPX6', { content: 'Powerful water jets', rowspan: 1 }, 'Powerful water jets (12.5mm nozzle) from any direction.'],
        ['IPX7', { content: 'Immersion up to 1m', rowspan: 1 }, 'Ingress of water in harmful quantity shall not be possible when immersed in water up to 1m for 30 minutes.'],
        ['IPX8', { content: 'Immersion beyond 1m', rowspan: 1 }, 'Suitable for continuous immersion in water under conditions specified by the manufacturer.'],
        ['IPX9', { content: 'High pressure and temperature water jets', rowspan: 1 }, 'Protected against close-range high pressure, high temperature spray downs.'],
        [{ content: 'IK Ratings (IEC 62262)', colspan: 3, className: 'font-bold text-center bg-slate-100' }],
        [{ content: 'IK Code', colspan: 2, className: 'font-semibold' }, { content: 'Impact Energy (Joules)', className: 'font-semibold' }],
        [{ content: 'IK00', colspan: 2 }, 'No protection'],
        [{ content: 'IK01', colspan: 2 }, '0.14 J'],
        [{ content: 'IK02', colspan: 2 }, '0.2 J'],
        [{ content: 'IK03', colspan: 2 }, '0.35 J'],
        [{ content: 'IK04', colspan: 2 }, '0.5 J'],
        [{ content: 'IK05', colspan: 2 }, '0.7 J'],
        [{ content: 'IK06', colspan: 2 }, '1 J'],
        [{ content: 'IK07', colspan: 2 }, '2 J'],
        [{ content: 'IK08', colspan: 2 }, '5 J'],
        [{ content: 'IK09', colspan: 2 }, '10 J'],
        [{ content: 'IK10', colspan: 2 }, '20 J'],
        [{ content: 'NEMA to IP Conversion (Approximate)', colspan: 3, className: 'font-bold text-center bg-slate-100' }],
        [{ content: 'NEMA Type', colspan: 2, className: 'font-semibold' }, { content: 'Approximate IP Equivalent', className: 'font-semibold' }],
        [{ content: '1', colspan: 2 }, 'IP20'],
        [{ content: '2', colspan: 2 }, 'IP22'],
        [{ content: '3, 3R, 3S', colspan: 2 }, 'IP54 (3R is weather-resistant, IP24 minimum)'],
        [{ content: '4, 4X', colspan: 2 }, 'IP66'],
        [{ content: '5', colspan: 2 }, 'IP52'],
        [{ content: '6', colspan: 2 }, 'IP67'],
        [{ content: '6P', colspan: 2 }, 'IP68'],
        [{ content: '12, 12K', colspan: 2 }, 'IP52 (12K with knockouts)'],
        [{ content: '13', colspan: 2 }, 'IP54'],
    ]
};

export const standardFuseClassesTable: ReferenceTable = {
    id: 'standardFuseClasses',
    title: 'chapters.conversions.items.standardFuseClasses.title',
    description: 'chapters.conversions.items.standardFuseClasses.description',
    headers: [
        'chapters.conversions.items.standardFuseClasses.headers.class',
        'chapters.conversions.items.standardFuseClasses.headers.voltage',
        'chapters.conversions.items.standardFuseClasses.headers.amperage',
        'chapters.conversions.items.standardFuseClasses.headers.ir',
        'chapters.conversions.items.standardFuseClasses.headers.characteristics',
    ],
    rows: [
        ['gG/gL', '500-690V', '0.5A - 1250A', '80-120kA', 'chapters.conversions.items.standardFuseClasses.rows.gg.desc'],
        ['aM', '500-690V', '0.5A - 1250A', '100-120kA', 'chapters.conversions.items.standardFuseClasses.rows.am.desc'],
        ['Class J', '600V', '0A - 600A', '200kA', 'chapters.conversions.items.standardFuseClasses.rows.j.desc'],
        ['Class L', '600V', '601A - 6000A', '200kA', 'chapters.conversions.items.standardFuseClasses.rows.l.desc'],
        ['Class CC', '600V', '0A - 30A', '200kA', 'chapters.conversions.items.standardFuseClasses.rows.cc.desc'],
        ['Class T', '300-600V', '0A - 1200A', '200kA', 'chapters.conversions.items.standardFuseClasses.rows.t.desc'],
        ['Class RK1', '250-600V', '0A - 600A', '200kA', 'chapters.conversions.items.standardFuseClasses.rows.rk1.desc'],
        ['Class RK5', '250-600V', '0A - 600A', '200kA', 'chapters.conversions.items.standardFuseClasses.rows.rk5.desc'],
    ],
};

export const iecApplianceClassesTable: ReferenceTable = {
    id: 'iecApplianceClasses',
    title: 'chapters.conversions.items.iecApplianceClasses.title',
    description: 'chapters.conversions.items.iecApplianceClasses.description',
    headers: [
        'chapters.conversions.items.iecApplianceClasses.headers.class',
        'chapters.conversions.items.iecApplianceClasses.headers.symbol',
        'chapters.conversions.items.iecApplianceClasses.headers.desc',
        'chapters.conversions.items.iecApplianceClasses.headers.reqs'
    ],
    rows: [
        ['Class 0', 'chapters.conversions.items.iecApplianceClasses.rows.none', 'chapters.conversions.items.iecApplianceClasses.rows.c0_desc', 'chapters.conversions.items.iecApplianceClasses.rows.c0_reqs'],
        ['Class I', 'chapters.conversions.items.iecApplianceClasses.rows.c1_symbol', 'chapters.conversions.items.iecApplianceClasses.rows.c1_desc', 'chapters.conversions.items.iecApplianceClasses.rows.c1_reqs'],
        ['Class II', 'chapters.conversions.items.iecApplianceClasses.rows.c2_symbol', 'chapters.conversions.items.iecApplianceClasses.rows.c2_desc', 'chapters.conversions.items.iecApplianceClasses.rows.c2_reqs'],
        ['Class III', 'chapters.conversions.items.iecApplianceClasses.rows.c3_symbol', 'chapters.conversions.items.iecApplianceClasses.rows.c3_desc', 'chapters.conversions.items.iecApplianceClasses.rows.c3_reqs'],
    ],
};

export const circuitBreakerCurvesTable: ReferenceTable = {
    id: 'circuitBreakerCurves',
    title: 'chapters.conversions.items.circuitBreakerCurves.title',
    description: 'chapters.conversions.items.circuitBreakerCurves.description',
    headers: [
        'chapters.conversions.items.circuitBreakerCurves.headers.type',
        'chapters.conversions.items.circuitBreakerCurves.headers.trip',
        'chapters.conversions.items.circuitBreakerCurves.headers.app',
    ],
    rows: [
        ['B', '3-5 x In', 'chapters.conversions.items.circuitBreakerCurves.rows.b_app'],
        ['C', '5-10 x In', 'chapters.conversions.items.circuitBreakerCurves.rows.c_app'],
        ['D', '10-20 x In', 'chapters.conversions.items.circuitBreakerCurves.rows.d_app'],
        ['K', '10-14 x In', 'chapters.conversions.items.circuitBreakerCurves.rows.k_app'],
        ['Z', '2-3 x In', 'chapters.conversions.items.circuitBreakerCurves.rows.z_app'],
    ],
};


export const insulationClassesTable: ReferenceTable = {
    id: 'insulationClasses',
    title: 'chapters.motors.items.insulationClasses.title',
    description: 'chapters.motors.items.insulationClasses.description',
    headers: ['chapters.motors.items.insulationClasses.headers.class', 'chapters.motors.items.insulationClasses.headers.temp', 'chapters.motors.items.insulationClasses.headers.material'],
    rows: [
        ['Y', '90 °C', 'chapters.motors.items.insulationClasses.rows.y_mat'],
        ['A', '105 °C', 'chapters.motors.items.insulationClasses.rows.a_mat'],
        ['E', '120 °C', 'chapters.motors.items.insulationClasses.rows.e_mat'],
        ['B', '130 °C', 'chapters.motors.items.insulationClasses.rows.b_mat'],
        ['F', '155 °C', 'chapters.motors.items.insulationClasses.rows.f_mat'],
        ['H', '180 °C', 'chapters.motors.items.insulationClasses.rows.h_mat'],
        ['C', '>180 °C', 'chapters.motors.items.insulationClasses.rows.c_mat'],
    ]
};

export const nemaMotorStarterSizesTable: ReferenceTable = {
    id: 'nemaMotorStarterSizes',
    title: 'chapters.motors.items.nemaMotorStarterSizes.title',
    description: 'chapters.motors.items.nemaMotorStarterSizes.description',
    headers: [
        {content: 'chapters.motors.items.nemaMotorStarterSizes.headers.size', rowspan: 2},
        {content: 'chapters.motors.items.nemaMotorStarterSizes.headers.current', rowspan: 2},
        {content: 'chapters.motors.items.nemaMotorStarterSizes.headers.power', colspan: 3, className: 'text-center'},
    ],
    rows: [
        [{content: '200/230V', className:'text-center'}, {content: '460/575V', className:'text-center'}, {content: '2300V', className:'text-center'}],
        ['00', '9A', '1.5 HP', '2 HP', ''],
        ['0', '18A', '3 HP', '5 HP', ''],
        ['1', '27A', '7.5 HP', '10 HP', ''],
        ['2', '45A', '15 HP', '25 HP', ''],
        ['3', '90A', '30 HP', '50 HP', ''],
        ['4', '135A', '50 HP', '100 HP', ''],
        ['5', '270A', '100 HP', '200 HP', ''],
        ['6', '540A', '200 HP', '400 HP', '700 HP'],
        ['7', '810A', '300 HP', '600 HP', '1250 HP'],
    ]
};

export const standardMotorPowerRatingsTable: ReferenceTable = {
    id: 'standardMotorPowerRatings',
    title: 'chapters.motors.items.standardMotorPowerRatings.title',
    description: 'chapters.motors.items.standardMotorPowerRatings.description',
    headers: ['IEC (kW)', 'NEMA (HP)'],
    rows: [
        ['0.06', '1/12'],
        ['0.09', '1/8'],
        ['0.12', '1/6'],
        ['0.18', '1/4'],
        ['0.25', '1/3'],
        ['0.37', '1/2'],
        ['0.55', '3/4'],
        ['0.75', '1'],
        ['1.1', '1.5'],
        ['1.5', '2'],
        ['2.2', '3'],
        ['3', '—'],
        ['4', '5'],
        ['5.5', '7.5'],
        ['7.5', '10'],
        ['11', '15'],
        ['15', '20'],
        ['18.5', '25'],
        ['22', '30'],
        ['30', '40'],
        ['37', '50'],
        ['45', '60'],
        ['55', '75'],
        ['75', '100'],
        ['90', '125'],
        ['110', '150'],
        ['132', '200'],
        ['160', '250'],
        ['200', '300'],
        ['250', '400'],
    ]
};

export const cableTrayFillTable: ReferenceTable = {
    id: 'cableTrayFill',
    title: 'chapters.wiring.items.cableTrayFill.title',
    description: 'chapters.wiring.items.cableTrayFill.description',
    headers: ['chapters.wiring.items.cableTrayFill.headers.type', 'chapters.wiring.items.cableTrayFill.headers.rule', 'chapters.wiring.items.cableTrayFill.headers.fill'],
    rows: [
        [
            'chapters.wiring.items.cableTrayFill.rows.mc.type',
            'chapters.wiring.items.cableTrayFill.rows.mc.rule',
            'chapters.wiring.items.cableTrayFill.rows.mc.fill',
        ],
        [
            'chapters.wiring.items.cableTrayFill.rows.multi_lt4.type',
            'chapters.wiring.items.cableTrayFill.rows.multi_lt4.rule',
            'chapters.wiring.items.cableTrayFill.rows.multi_lt4.fill',
        ],
        [
            'chapters.wiring.items.cableTrayFill.rows.single_gt4.type',
            'chapters.wiring.items.cableTrayFill.rows.single_gt4.rule',
            'chapters.wiring.items.cableTrayFill.rows.single_gt4.fill',
        ],
        [
            'chapters.wiring.items.cableTrayFill.rows.control.type',
            'chapters.wiring.items.cableTrayFill.rows.control.rule',
            'chapters.wiring.items.cableTrayFill.rows.control.fill',
        ],
        [
            'chapters.wiring.items.cableTrayFill.rows.solid.type',
            'chapters.wiring.items.cableTrayFill.rows.solid.rule',
            'chapters.wiring.items.cableTrayFill.rows.solid.fill',
        ],
    ]
};

export const iecUtilizationCategoriesTable: ReferenceTable = {
    id: 'iecUtilizationCategories',
    title: 'chapters.motors.items.iecUtilizationCategories.title',
    description: 'chapters.motors.items.iecUtilizationCategories.description',
    headers: ['chapters.motors.items.iecUtilizationCategories.headers.category', 'chapters.motors.items.iecUtilizationCategories.headers.description', 'chapters.motors.items.iecUtilizationCategories.headers.application'],
    rows: [
        [{ content: 'chapters.motors.items.iecUtilizationCategories.rows.ac.category', colspan: 3, className: 'font-bold text-center bg-card-secondary' }],
        ['AC-1', 'chapters.motors.items.iecUtilizationCategories.rows.ac1.desc', 'chapters.motors.items.iecUtilizationCategories.rows.ac1.app'],
        ['AC-2', 'chapters.motors.items.iecUtilizationCategories.rows.ac2.desc', 'chapters.motors.items.iecUtilizationCategories.rows.ac2.app'],
        ['AC-3', 'chapters.motors.items.iecUtilizationCategories.rows.ac3.desc', 'chapters.motors.items.iecUtilizationCategories.rows.ac3.app'],
        ['AC-4', 'chapters.motors.items.iecUtilizationCategories.rows.ac4.desc', 'chapters.motors.items.iecUtilizationCategories.rows.ac4.app'],
        ['AC-5a', 'chapters.motors.items.iecUtilizationCategories.rows.ac5a.desc', 'chapters.motors.items.iecUtilizationCategories.rows.ac5a.app'],
        ['AC-6a', 'chapters.motors.items.iecUtilizationCategories.rows.ac6a.desc', 'chapters.motors.items.iecUtilizationCategories.rows.ac6a.app'],
        ['AC-7a', 'chapters.motors.items.iecUtilizationCategories.rows.ac7a.desc', 'chapters.motors.items.iecUtilizationCategories.rows.ac7a.app'],
        ['AC-8a', 'chapters.motors.items.iecUtilizationCategories.rows.ac8a.desc', 'chapters.motors.items.iecUtilizationCategories.rows.ac8a.app'],
        [{ content: 'chapters.motors.items.iecUtilizationCategories.rows.dc.category', colspan: 3, className: 'font-bold text-center bg-card-secondary' }],
        ['DC-1', 'chapters.motors.items.iecUtilizationCategories.rows.dc1.desc', 'chapters.motors.items.iecUtilizationCategories.rows.dc1.app'],
        ['DC-3', 'chapters.motors.items.iecUtilizationCategories.rows.dc3.desc', 'chapters.motors.items.iecUtilizationCategories.rows.dc3.app'],
        ['DC-5', 'chapters.motors.items.iecUtilizationCategories.rows.dc5.desc', 'chapters.motors.items.iecUtilizationCategories.rows.dc5.app'],
    ]
};

export const cableGlandSizesTable: ReferenceTable = {
    id: 'cableGlandSizes',
    title: 'chapters.conversions.items.cableGlandSizes.title',
    description: 'chapters.conversions.items.cableGlandSizes.description',
    headers: [
        'chapters.conversions.items.cableGlandSizes.headers.metric',
        'chapters.conversions.items.cableGlandSizes.headers.pg',
        'chapters.conversions.items.cableGlandSizes.headers.range',
        'chapters.conversions.items.cableGlandSizes.headers.hole',
    ],
    rows: [
        ['M12x1.5', 'PG7', '3 - 6.5', '12.5'],
        ['M16x1.5', 'PG9', '4 - 8', '16.5'],
        ['M20x1.5', 'PG11, PG13.5', '6 - 12', '20.5'],
        ['M25x1.5', 'PG16, PG21', '10 - 17', '25.5'],
        ['M32x1.5', 'PG29', '15 - 22', '32.5'],
        ['M40x1.5', 'PG36', '19 - 28', '40.5'],
        ['M50x1.5', 'PG42', '25 - 35', '50.5'],
        ['M63x1.5', 'PG48', '32 - 45', '63.5'],
    ]
};

export const standardMotorVoltagesTable: ReferenceTable = {
    id: 'standardMotorVoltages',
    title: 'chapters.motors.items.standardMotorVoltages.title',
    description: 'chapters.motors.items.standardMotorVoltages.description',
    headers: [ 'chapters.motors.items.standardMotorVoltages.headers.system', 'chapters.motors.items.standardMotorVoltages.headers.voltage', 'chapters.motors.items.standardMotorVoltages.headers.frequency' ],
    rows: [
        [{ content: 'chapters.motors.items.standardMotorVoltages.rows.iec_lv.system', colspan: 3, className: 'font-bold text-center bg-card-secondary' }],
        ['IEC 3-Phase', '230/400V', '50 Hz'],
        ['IEC 3-Phase', '400/690V', '50 Hz'],
        ['IEC 3-Phase', '500V', '50 Hz'],
        [{ content: 'chapters.motors.items.standardMotorVoltages.rows.nema_lv.system', colspan: 3, className: 'font-bold text-center bg-card-secondary' }],
        ['NEMA 3-Phase', '208V', '60 Hz'],
        ['NEMA 3-Phase', '230/460V', '60 Hz'],
        ['NEMA 3-Phase', '575V', '60 Hz'],
        [{ content: 'chapters.motors.items.standardMotorVoltages.rows.mv.system', colspan: 3, className: 'font-bold text-center bg-card-secondary' }],
        ['IEC/NEMA MV', '2300/4160V', '50/60 Hz'],
        ['IEC/NEMA MV', '3300V', '50 Hz'],
        ['IEC/NEMA MV', '6600V', '50 Hz'],
    ]
};

export const hazardousAreaClassificationsTable: ReferenceTable = {
    id: 'hazardousAreaClassifications',
    title: 'chapters.conversions.items.hazardousAreaClassifications.title',
    description: 'chapters.conversions.items.hazardousAreaClassifications.description',
    headers: [ 'chapters.conversions.items.hazardousAreaClassifications.headers.system', 'chapters.conversions.items.hazardousAreaClassifications.headers.category', 'chapters.conversions.items.hazardousAreaClassifications.headers.description' ],
    rows: [
        [{ content: 'chapters.conversions.items.hazardousAreaClassifications.rows.nec.system', rowspan: 5, className: 'font-semibold align-top' }, 'chapters.conversions.items.hazardousAreaClassifications.rows.nec_class1.category', 'chapters.conversions.items.hazardousAreaClassifications.rows.nec_class1.desc'],
        ['chapters.conversions.items.hazardousAreaClassifications.rows.nec_class2.category', 'chapters.conversions.items.hazardousAreaClassifications.rows.nec_class2.desc'],
        ['chapters.conversions.items.hazardousAreaClassifications.rows.nec_class3.category', 'chapters.conversions.items.hazardousAreaClassifications.rows.nec_class3.desc'],
        ['chapters.conversions.items.hazardousAreaClassifications.rows.nec_div1.category', 'chapters.conversions.items.hazardousAreaClassifications.rows.nec_div1.desc'],
        ['chapters.conversions.items.hazardousAreaClassifications.rows.nec_div2.category', 'chapters.conversions.items.hazardousAreaClassifications.rows.nec_div2.desc'],
        [{ content: 'chapters.conversions.items.hazardousAreaClassifications.rows.iec.system', rowspan: 6, className: 'font-semibold align-top' }, 'chapters.conversions.items.hazardousAreaClassifications.rows.iec_zone0.category', 'chapters.conversions.items.hazardousAreaClassifications.rows.iec_zone0.desc'],
        ['chapters.conversions.items.hazardousAreaClassifications.rows.iec_zone1.category', 'chapters.conversions.items.hazardousAreaClassifications.rows.iec_zone1.desc'],
        ['chapters.conversions.items.hazardousAreaClassifications.rows.iec_zone2.category', 'chapters.conversions.items.hazardousAreaClassifications.rows.iec_zone2.desc'],
        ['chapters.conversions.items.hazardousAreaClassifications.rows.iec_zone20.category', 'chapters.conversions.items.hazardousAreaClassifications.rows.iec_zone20.desc'],
        ['chapters.conversions.items.hazardousAreaClassifications.rows.iec_zone21.category', 'chapters.conversions.items.hazardousAreaClassifications.rows.iec_zone21.desc'],
        ['chapters.conversions.items.hazardousAreaClassifications.rows.iec_zone22.category', 'chapters.conversions.items.hazardousAreaClassifications.rows.iec_zone22.desc'],
    ]
};