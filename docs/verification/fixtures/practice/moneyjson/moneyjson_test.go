package moneyjson

import (
	"encoding/json"
	jsonv2 "encoding/json/v2"
	"errors"
	"testing"
)

// Go 1.27 has two JSON APIs: the classic encoding/json and encoding/json/v2.
// Money must behave the same in both; TestV2IsStricter shows where v2 differs on purpose.
var apis = []struct {
	name      string
	marshal   func(any) ([]byte, error)
	unmarshal func([]byte, any) error
}{
	{"encoding/json", json.Marshal, json.Unmarshal},
	{"encoding/json/v2", func(v any) ([]byte, error) { return jsonv2.Marshal(v) }, func(b []byte, v any) error { return jsonv2.Unmarshal(b, v) }},
}

func TestMarshal(t *testing.T) {
	tests := []struct {
		name string
		in   any
		want string
	}{
		{"value", Money{1250, "EUR"}, `{"minor":1250,"currency":"EUR"}`},
		{"pointer", &Money{-5, "USD"}, `{"minor":-5,"currency":"USD"}`},
		{"zero amount", Money{0, "JPY"}, `{"minor":0,"currency":"JPY"}`},
		// A struct passed by value: its field is not addressable, so encoding/json calls only a value-receiver MarshalJSON.
		{"field of a struct passed by value", struct{ Price Money }{Money{1250, "EUR"}}, `{"Price":{"minor":1250,"currency":"EUR"}}`},
	}
	for _, api := range apis {
		for _, tt := range tests {
			t.Run(api.name+"/"+tt.name, func(t *testing.T) {
				got, err := api.marshal(tt.in)
				if err != nil {
					t.Fatalf("Marshal(%#v) error: %v", tt.in, err)
				}
				if string(got) != tt.want {
					t.Errorf("Marshal(%#v) = %s, want %s", tt.in, got, tt.want)
				}
			})
		}
	}
}

func TestUnmarshal(t *testing.T) {
	for _, api := range apis {
		t.Run(api.name, func(t *testing.T) {
			var got Money
			if err := api.unmarshal([]byte(`{"minor":1250,"currency":"EUR"}`), &got); err != nil {
				t.Fatalf("Unmarshal error: %v", err)
			}
			if want := (Money{1250, "EUR"}); got != want {
				t.Fatalf("Unmarshal = %+v, want %+v: does UnmarshalJSON change a copy?", got, want)
			}
			var list []Money
			if err := api.unmarshal([]byte(`[{"minor":5,"currency":"USD"},{"currency":"BHD","minor":0}]`), &list); err != nil {
				t.Fatalf("Unmarshal of a list: %v", err)
			}
			if len(list) != 2 || list[0] != (Money{5, "USD"}) || list[1] != (Money{0, "BHD"}) {
				t.Fatalf("Unmarshal of a list = %+v", list)
			}
		})
	}
}

func TestRoundTrip(t *testing.T) {
	for _, api := range apis {
		for _, m := range []Money{{1250, "EUR"}, {-5, "USD"}, {0, "JPY"}, {9007199254740993, "EUR"}} {
			b, err := api.marshal(m)
			if err != nil {
				t.Fatal(err)
			}
			var back Money
			if err := api.unmarshal(b, &back); err != nil {
				t.Fatalf("%s: Unmarshal(%s): %v", api.name, b, err)
			}
			if back != m {
				t.Errorf("%s: round trip of %+v gave %+v", api.name, m, back)
			}
		}
	}
}

func TestUnmarshalRejects(t *testing.T) {
	tests := []struct{ name, in string }{
		{"minor is missing", `{"currency":"EUR"}`},
		{"minor is a string", `{"minor":"1250","currency":"EUR"}`},
		{"minor is a fraction", `{"minor":12.5,"currency":"EUR"}`},
		{"currency is missing", `{"minor":1250}`},
		{"currency in lower case", `{"minor":1250,"currency":"eur"}`},
		{"currency too long", `{"minor":1250,"currency":"EURO"}`},
		{"not an object", `"12.50 EUR"`},
		{"null", `null`},
	}
	for _, api := range apis {
		for _, tt := range tests {
			t.Run(api.name+"/"+tt.name, func(t *testing.T) {
				m := Money{7, "GBP"}
				err := api.unmarshal([]byte(tt.in), &m)
				// encoding/json returns the method's error as is; v2 wraps it in *json.SemanticError,
				// so only errors.Is finds ErrBadMoney in both.
				if !errors.Is(err, ErrBadMoney) {
					t.Fatalf("Unmarshal(%s) error = %v, want one that wraps ErrBadMoney", tt.in, err)
				}
				if m != (Money{7, "GBP"}) {
					t.Errorf("after a failed Unmarshal(%s) the value changed to %+v", tt.in, m)
				}
			})
		}
	}
}

// TestV2IsStricter documents differences of the two APIs that do not depend on your methods:
// v2 checks the JSON text itself before UnmarshalJSON is called.
func TestV2IsStricter(t *testing.T) {
	dup := []byte(`{"minor":1,"minor":2,"currency":"EUR"}`)
	var a, b Money
	if err := json.Unmarshal(dup, &a); err != nil || a.Minor != 2 {
		t.Errorf("encoding/json, a repeated name: %+v, %v; the last value wins", a, err)
	}
	if err := jsonv2.Unmarshal(dup, &b); err == nil || errors.Is(err, ErrBadMoney) {
		t.Errorf("encoding/json/v2, a repeated name: %v; v2 rejects it before the method runs", err)
	}
	v1, _ := json.Marshal([]Money(nil))
	v2, _ := jsonv2.Marshal([]Money(nil))
	if string(v1) != "null" || string(v2) != "[]" {
		t.Errorf("a nil slice: encoding/json %s, v2 %s; want null and []", v1, v2)
	}
}
