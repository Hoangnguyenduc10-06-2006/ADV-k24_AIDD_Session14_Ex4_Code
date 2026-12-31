// Test bao quanh src/pricing.js: ghi lại hành vi đang có trước khi dọn, kể cả chỗ lạ (ghi lại, chưa sửa).
const test = require('node:test');
const assert = require('node:assert/strict');
const { calculatePrice, invoiceLine } = require('../src/pricing');

test('bao quanh: giặt sấy 3,5 kg (làm tròn 0,5 kg và nghìn đồng)', () => {
  assert.equal(calculatePrice({ service: 'wash_dry', kg: 3.5 }), 53000);
  assert.equal(calculatePrice({ service: 'wash_dry', kg: 3.1 }), 53000);
  assert.equal(invoiceLine({ service: 'wash_dry', kg: 3.5 }), 'Giặt sấy 3,5 kg x 15.000đ = 53.000đ');
});

test('bao quanh: mức tối thiểu của giặt sấy, giặt ủi và ủi', () => {
  assert.equal(calculatePrice({ service: 'wash_dry', kg: 2 }), 45000);
  assert.equal(invoiceLine({ service: 'wash_dry', kg: 2 }), 'Giặt sấy 3 kg x 15.000đ = 45.000đ');
  assert.equal(calculatePrice({ service: 'wash_iron', kg: 1 }), 75000);
  assert.equal(invoiceLine({ service: 'wash_iron', kg: 1 }), 'Giặt ủi 3 kg x 25.000đ = 75.000đ');
  assert.equal(calculatePrice({ service: 'iron', kg: 1 }), 24000);
  assert.equal(invoiceLine({ service: 'iron', kg: 1 }), 'Ủi 2 kg x 12.000đ = 24.000đ');
});

test('bao quanh: gấp trong ngày (giặt ủi +50%, ủi +30%)', () => {
  assert.equal(calculatePrice({ service: 'wash_iron', kg: 4, rush: true }), 150000);
  assert.equal(invoiceLine({ service: 'wash_iron', kg: 4, rush: true }), 'Giặt ủi 4 kg x 25.000đ, gấp +50% = 150.000đ');
  assert.equal(calculatePrice({ service: 'iron', kg: 3, rush: true }), 47000);
  assert.equal(invoiceLine({ service: 'iron', kg: 3, rush: true }), 'Ủi 3 kg x 12.000đ, gấp +30% = 47.000đ');
});

test('bao quanh: giặt khô và thành viên trên 5 kg / 5 món', () => {
  assert.equal(calculatePrice({ service: 'dry_clean', item_count: 2 }), 120000);
  assert.equal(invoiceLine({ service: 'dry_clean', item_count: 2 }), 'Giặt khô 2 món x 60.000đ = 120.000đ');
  assert.equal(calculatePrice({ service: 'dry_clean', item_count: 6, member: true, rush: true }), 486000);
  assert.equal(
    invoiceLine({ service: 'dry_clean', item_count: 6, member: true, rush: true }),
    'Giặt khô 6 món x 60.000đ, thành viên -10%, gấp +50% = 486.000đ'
  );
  assert.equal(calculatePrice({ service: 'wash_dry', kg: 5.5, member: true }), 74000);
  assert.equal(
    invoiceLine({ service: 'wash_dry', kg: 5.5, member: true }),
    'Giặt sấy 5,5 kg x 15.000đ, thành viên -10% = 74.000đ'
  );
});

test('bao quanh: thành viên đúng 5 kg không được giảm 10% (chỗ lạ, ghi lại, chưa sửa)', () => {
  assert.equal(calculatePrice({ service: 'wash_dry', kg: 5, member: true }), 75000);
  assert.equal(invoiceLine({ service: 'wash_dry', kg: 5, member: true }), 'Giặt sấy 5 kg x 15.000đ = 75.000đ');
});

test('bao quanh: dịch vụ không có trong bảng giá trả -1 (chỗ lạ, ghi lại, chưa sửa)', () => {
  assert.equal(calculatePrice({ service: 'steam', kg: 3 }), -1);
  assert.equal(invoiceLine({ service: 'steam', kg: 3 }), 'Dịch vụ không rõ: steam');
});
