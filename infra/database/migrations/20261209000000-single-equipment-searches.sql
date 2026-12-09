-- Up Migration
ALTER TABLE oip.saved_equipment_searches
 DROP CONSTRAINT saved_equipment_searches_codes_check;
ALTER TABLE oip.saved_equipment_searches
 ADD CONSTRAINT saved_equipment_searches_codes_check
 CHECK (jsonb_typeof(codes)='array' AND jsonb_array_length(codes) BETWEEN 1 AND 100);
