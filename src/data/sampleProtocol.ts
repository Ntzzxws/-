import { TestProtocol } from '../types';
import { getPresetProtocol } from './radiatorPresets';

export const DEFAULT_PROTOCOL: TestProtocol = getPresetProtocol('steel_panel', {
  id: 'protocol-159-26',
  protocolNumber: '159/26',
  protocolDate: '17 июля 2026 г.',
  generalInfo: {
    labActivityPlace: '601021, Владимирская область, Киржачский район, г. Киржач, мкр. Красный Октябрь, ул. Первомайская, д. 1',
    sampleName: 'Радиатор отопительный стальной панельный торговой марки Smartinstall, модель С21 500 1000 Тип 21 высота 500 мм, длина 1000 мм с боковым подключением, идентификационные номера 0607261-19, 0607261-21, 0607261-24, 3 шт. Образцы получены в потребительской упаковке.',
    reason: 'направление от ООО «Посейдон» № 0607261 от 08.07.2026',
    manufacturer: 'ООО «РТР», Россия',
    customerInfo: 'Орган по сертификации ООО «Посейдон»\nтел. +7 926 1751164\nE-mail msk.poseidon@mail.ru\nЮридический адрес 108817, Россия, город Москва, Внуковское поселение, бульвар Андрея Тарковского, дом 9 эт.1 пом. VIII\nФактический адрес: 105037, РОССИЯ, г Москва, городок имени Баумана, дом 2, строение 10 помещение 50',
    samplingAct: 'направление от ООО «Посейдон» № 0607261 от 08.07.2026',
    sampleReceiptDate: '08.07.2026',
    testingPeriod: '08.07.2026-16.07.2026',
  },
});

export const TEMPLATES: { id: string; name: string; description: string; data: Partial<TestProtocol> }[] = [
  {
    id: 'steel-tubular',
    name: 'Стальные трубчатые радиаторы (ГОСТ 31311-2022)',
    description: 'Испытания трубчатых радиаторов (Shift и др.): толщина стенки коллектора и канала, калибры G 1/2, расчет теплового потока.',
    data: getPresetProtocol('steel_tubular'),
  },
  {
    id: 'cast-iron',
    name: 'Чугунные радиаторы (ГОСТ 31311-2022)',
    description: 'Испытания чугунных радиаторов (РАДИМАКС YORK и др.): смещение плоскостей, толщина стенки ≥4.0 мм, калибры G 1 1/4.',
    data: getPresetProtocol('cast_iron'),
  },
  {
    id: 'convector',
    name: 'Конвекторы отопления (ГОСТ 31311-2022)',
    description: 'Конвекторы ARBONIA: 3 участка толщины дорнования, калибры G 3/4, доступ для очистки (11.1.2) и плотность оребрения (11.1.3).',
    data: getPresetProtocol('convector'),
  },
  {
    id: 'steel-panel',
    name: 'Стальные панельные радиаторы (ГОСТ 31311-2022)',
    description: 'Панельные радиаторы (RUTERM, тип 22 и др.): толщина панели ≥1.2 мм, прочность при 2.5 МПа, калибры G 1/2.',
    data: getPresetProtocol('steel_panel'),
  },
  {
    id: 'aluminum-bimetal',
    name: 'Алюминиевые / Биметаллические секционные',
    description: 'Секционные радиаторы (МИКТЕРМ и др.): толщина стенки, калибры G 1, расчет теплоотдачи.',
    data: getPresetProtocol('aluminum_bimetal'),
  },
];
