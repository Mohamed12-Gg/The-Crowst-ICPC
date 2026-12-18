#!/usr/bin/env bash
# 19 checks against a running server. Usage: PORT=3111 node src/server.js & then bash test/smoke.sh
set -u
B=${B:-http://localhost:3111}
j() { curl -s -b /tmp/c-$1 -c /tmp/c-$1 -H 'Content-Type: application/json' "${@:2}"; }
pass=0; fail=0
chk() { if echo "$2" | grep -q "$3"; then echo "PASS $1"; pass=$((pass+1)); else echo "FAIL $1 -> $(echo "$2" | head -c 200)"; fail=$((fail+1)); fi }
chk health "$(curl -s $B/api/health)" '"ok":true'
chk no-cookie-401 "$(curl -s $B/api/me/dashboard)" 'not_authenticated'
chk login-trainee "$(j tr -X POST $B/api/auth/login -d '{"email":"trainee@crowst.local","password":"Trainee#2026"}')" '"role":"trainee"'
chk me "$(j tr $B/api/auth/me)" 'trainee@crowst.local'
D=$(j tr $B/api/me/dashboard); chk dashboard-stats "$D" '"solved":'
chk dashboard-weakness "$D" '"tag":'
chk plan "$(j tr $B/api/me/plan)" '"topics":'
chk trainee-cannot-admin "$(j tr $B/api/admin/users)" 'forbidden'
chk login-admin "$(j ad -X POST $B/api/auth/login -d '{"email":"admin@crowst.local","password":"Admin#2026"}')" 'super_admin'
chk admin-users "$(j ad $B/api/admin/users)" 'trainer@crowst.local'
NEW=$(j ad -X POST $B/api/admin/users -d '{"email":"t2@crowst.local","name":"t2","role":"trainer"}'); chk admin-create-trainer "$NEW" 'temp_password'
TID=$(echo "$NEW" | sed -n 's/.*"id":"\([^"]*\)".*/\1/p')
chk link-trainer-guard "$(j ad -X PATCH $B/api/admin/users/$TID/trainer -d "{\"trainer_id\":\"$TID\"}")" 'not_a_trainee'
chk login-trainer "$(j trn -X POST $B/api/auth/login -d '{"email":"trainer@crowst.local","password":"Trainer#2026"}')" 'trainer'
TRAINEES=$(j trn $B/api/trainer/trainees); chk trainer-trainees "$TRAINEES" '"handle":'
TRID=$(echo "$TRAINEES" | sed -n 's/.*"id":"\([^"]*\)".*/\1/p')
chk trainer-sees-dashboard "$(j trn $B/api/trainer/trainees/$TRID/dashboard)" '"weakness":'
CH=$(j tr -X POST $B/api/challenges -d '{"duration_min":45,"problems":["2291-A","1-A"]}'); chk challenge-create "$CH" '"status":"open"'
CID=$(echo "$CH" | sed -n 's/.*"id":"\([^"]*\)".*/\1/p')
chk challenge-join "$(j trn -X POST $B/api/challenges/$CID/join)" 'ends_at'
chk challenge-submit "$(j tr -X POST $B/api/challenges/$CID/submit -d '{"problem_key":"2291-A","solved":true,"minutes":12}')" '"solved":1'
chk challenge-board "$(j trn $B/api/challenges/$CID)" '"penalty":'
echo "---- pass=$pass fail=$fail"
