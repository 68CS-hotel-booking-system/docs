import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url));
export const id=(group,n)=>`${String(group).padEnd(8,'0')}-0000-4000-8000-${String(n).padStart(12,'0')}`;
const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const day=(n)=>new Date(Date.parse(today+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);
const password='NfrLocal2026'; // synthetic, isolated fixture only
const hash=()=>{const salt=crypto.randomBytes(16);return '{pbkdf2-v1}'+Buffer.concat([salt,crypto.pbkdf2Sync(password,salt,600000,32,'sha256')]).toString('hex');};
const customerHash=hash(),ownerHash=hash();
const sql=[`\\set ON_ERROR_STOP on`, 'BEGIN;',`CREATE OR REPLACE FUNCTION pg_temp.fixture_id(g int,n int) RETURNS uuid LANGUAGE SQL IMMUTABLE AS $$ SELECT (rpad(g::text,8,'0')||'-0000-4000-8000-'||lpad(n::text,12,'0'))::uuid $$;`];
sql.push(`INSERT INTO users(id,email,password_hash,full_name,phone,status,email_verified_at) SELECT pg_temp.fixture_id(1,n),'nfr-customer-'||n||'@example.test','${customerHash}','NFR Customer '||n,'+8491'||lpad(n::text,7,'0'),'active',now() FROM generate_series(1,200)n;`);
sql.push(`INSERT INTO users(id,email,password_hash,full_name,phone,status,email_verified_at) SELECT pg_temp.fixture_id(1,200+n),'nfr-owner-'||n||'@example.test','${ownerHash}','NFR Owner '||n,'+8492'||lpad(n::text,7,'0'),'active',now() FROM generate_series(1,2)n;`);
sql.push(`INSERT INTO user_roles(user_id,role_id) SELECT u.id,r.id FROM users u CROSS JOIN roles r WHERE (u.email LIKE 'nfr-customer-%' AND r.role_key='CUSTOMER') OR (u.email LIKE 'nfr-owner-%' AND r.role_key='HOTEL_OWNER');`);
sql.push(`INSERT INTO hotels(id,owner_user_id,city_id,name,slug,address,star_rating,status) SELECT pg_temp.fixture_id(2,n),pg_temp.fixture_id(1,CASE WHEN n<=25 OR n=51 THEN 201 ELSE 202 END),'822cafba-73f6-4ec0-bae7-71804535cae3','NFR Hotel '||n,'nfr-hotel-'||n,'Synthetic address '||n,4,'ACTIVE' FROM generate_series(1,51)n;`);
sql.push(`INSERT INTO hotel_contracts(id,contract_code,hotel_id,owner_user_id,commission_rate,commission_basis,starts_at,ends_at,status,created_by_user_id,has_been_activated) SELECT pg_temp.fixture_id(6,n),'NFR-CONTRACT-'||n,h.id,h.owner_user_id,10,'AFTER_DISCOUNT','2020-01-01','2099-01-01','ACTIVE',h.owner_user_id,true FROM generate_series(1,51)n JOIN hotels h ON h.id=pg_temp.fixture_id(2,n);`);
sql.push(`INSERT INTO room_types(id,hotel_id,name,max_occupancy,max_adults,max_children,base_price,is_active) SELECT pg_temp.fixture_id(3,n),pg_temp.fixture_id(2,((n-1)/5)+1),'NFR Room Type '||n,2,2,0,1000000,true FROM generate_series(1,250)n;
INSERT INTO room_types(id,hotel_id,name,max_occupancy,max_adults,max_children,base_price,is_active) VALUES(pg_temp.fixture_id(3,251),pg_temp.fixture_id(2,51),'NFR last room',2,2,0,1000000,true);`);
sql.push(`INSERT INTO rooms(id,hotel_id,room_type_id,room_number,readiness,operational_from) SELECT pg_temp.fixture_id(4,n),pg_temp.fixture_id(2,((n-1)/100)+1),pg_temp.fixture_id(3,((n-1)/20)+1),'NFR-'||n,'READY','2020-01-01' FROM generate_series(1,5000)n;
INSERT INTO rooms(id,hotel_id,room_type_id,room_number,readiness,operational_from) VALUES(pg_temp.fixture_id(4,5001),pg_temp.fixture_id(2,51),pg_temp.fixture_id(3,251),'NFR-last','READY','2020-01-01');`);
sql.push(`INSERT INTO room_rates(room_type_id,rate_date,amount) SELECT rt.id,'${day(0)}'::date+d,1000000 FROM room_types rt CROSS JOIN generate_series(0,89)d;`);
sql.push(`INSERT INTO bookings(id,booking_code,customer_id,hotel_id,booker_name_snapshot,booker_email_snapshot,booker_phone_snapshot,guest_name_snapshot,guest_email_snapshot,guest_phone_snapshot,check_in,check_out,days,nights,adults,status,room_subtotal_amount,subtotal_amount,total_amount,created_at,updated_at) SELECT pg_temp.fixture_id(5,n),'NFR-HIST-'||n,pg_temp.fixture_id(1,((n-1)%200)+1),pg_temp.fixture_id(2,((n-1)%50)+1),'NFR Guest','synthetic@example.test','+84909998877','NFR Guest','synthetic@example.test','+84909998877','${day(-400)}'::date+(n-1)/5000,'${day(-398)}'::date+(n-1)/5000,3,2,2,'CHECKED_OUT',2000000,2000000,2000000,'${day(-401)}','${day(-397)}' FROM generate_series(1,20000)n;`);
sql.push(`INSERT INTO booking_items(id,booking_id,hotel_id,room_type_id,room_type_name_snapshot,quantity,adults,room_subtotal_amount,subtotal_amount) SELECT pg_temp.fixture_id(7,n),b.id,b.hotel_id,pg_temp.fixture_id(3,((n-1)%250)+1),'NFR historical room',1,2,2000000,2000000 FROM generate_series(1,20000)n JOIN bookings b ON b.id=pg_temp.fixture_id(5,n);`);
// Historical hotel must match its room type; keep distribution coherent before FK insert.
sql[sql.length-1]=sql[sql.length-1].replace("pg_temp.fixture_id(3,((n-1)%250)+1)","pg_temp.fixture_id(3,(((n-1)%50)*5)+1)");
sql.push(`INSERT INTO booking_night_prices(booking_item_id,stay_date,unit_price) SELECT i.id,b.check_in+d,1000000 FROM booking_items i JOIN bookings b ON b.id=i.booking_id CROSS JOIN generate_series(0,1)d;
INSERT INTO booking_status_history(booking_id,from_status,to_status,reason,created_at) SELECT b.id,NULL,'CHECKED_OUT','Synthetic historical fixture',b.updated_at FROM bookings b;
INSERT INTO booking_commissions(booking_id,contract_id,owner_user_id,commission_rate,basis_amount,platform_amount,owner_amount,captured_at) SELECT b.id,c.id,c.owner_user_id,10,2000000,200000,1800000,b.created_at FROM bookings b JOIN hotel_contracts c ON c.hotel_id=b.hotel_id;`);
sql.push(`INSERT INTO hotel_vouchers(id,hotel_id,code,name,discount_type,discount_value,min_order_amount,starts_at,ends_at,usage_limit,enabled,created_by,created_at) VALUES(pg_temp.fixture_id(8,1),pg_temp.fixture_id(2,1),'NFRTEST','NFR test voucher','FIXED',10000,100000,'2020-01-01','2099-01-01',100000,true,pg_temp.fixture_id(1,201),now());`);
// Spread completed stays across non-overlapping two-night periods and all five room types.
for(let i=0;i<sql.length;i++) sql[i]=sql[i]
  .replaceAll("(n-1)/5000","((n-1)/2500)*2")
  .replaceAll("pg_temp.fixture_id(3,(((n-1)%50)*5)+1)","pg_temp.fixture_id(3,(((n-1)%50)*5)+(((n-1)/50)%5)+1)");
sql.push(`UPDATE bookings SET created_at=check_in-interval '1 day',updated_at=check_out+interval '12 hours';
UPDATE booking_status_history h SET created_at=b.updated_at FROM bookings b WHERE b.id=h.booking_id;
UPDATE booking_commissions c SET captured_at=b.created_at FROM bookings b WHERE b.id=c.booking_id;`);
sql.push('COMMIT;','ANALYZE;');
fs.writeFileSync(path.join(dir,'fixture.sql'),sql.join('\n'));
fs.writeFileSync(path.join(dir,'fixture.json'),JSON.stringify({today,checkIn:day(14),checkOut:day(16),cityId:'822cafba-73f6-4ec0-bae7-71804535cae3',customerId:id(1,1),ownerId:id(1,201),customerEmail:'nfr-customer-1@example.test',ownerEmail:'nfr-owner-1@example.test',password,hotelId:id(2,1),roomTypeId:id(3,1),ratesRoomTypeId:id(3,5),raceHotelId:id(2,51),raceRoomTypeId:id(3,251),voucherId:id(8,1),mainHotels:50,mainRoomTypes:250,mainRooms:5000,historicalBookings:20000,auxHotels:1,auxRoomTypes:1,auxRooms:1,customers:200,owners:2},null,2));
console.log('Generated synthetic fixture, benchmark dates',day(14),day(16));
