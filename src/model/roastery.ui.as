// The app's UI hints over the generated types: column widths, the column that fills a wide table, the form grid,
// hidden fields, custom cells and custom form fields (components/forms/, registered in RecordForm.vue).
// The blocks change the generated types in place; src/odata.ts imports this file once, before the types are used.
// https://odata.atscript.dev/guide/generating-models#enrich-the-generated-types
import { Cafe, Coffee, Order, OrderItem } from '../generated/roastery'

annotate Coffee {
    @ui.form.hidden
    @ui.table.type 'text'
    @ui.table.component 'coffee'
    @ui.table.selectWith 'origin_code'
    @ui.table.selectWith 'process_code'
    @ui.table.selectWith 'roastLevel'
    @ui.table.width '28ch'
    @ui.table.fill
    ID

    // The form shows these five first, so the cup score sits beside the process and the roast scale has a row
    @ui.form.order 1
    name

    @ui.form.order 2
    @ui.form.grid.colSpan 'half', 'half'
    @ui.table.width '15ch'
    origin_code

    @ui.form.hidden
    originName

    @ui.form.order 3
    @ui.form.grid.colSpan 'half', 'half'
    @ui.table.width '15ch'
    region_code

    @ui.form.hidden
    regionName

    @ui.form.order 4
    @ui.form.grid.colSpan 'half', 'half'
    @ui.table.width '11ch'
    process_code

    @ui.form.hidden
    processName

    // A new coffee's form starts at the service's defaults (DefaultValue in its $metadata), which the generated
    // types do not carry: roast 3 here, on sale below; no stock and no notes are the form's own empty values
    @meta.default '3'
    @ui.form.component 'roast-scale'
    @ui.table.component 'roast'
    @ui.table.width '9ch'
    roastLevel

    @ui.form.order 5
    @ui.form.component 'cup-score'
    @ui.form.grid.colSpan 'half', 'half'
    @ui.table.width '13ch'
    score

    @ui.form.component 'tags'
    notes

    @ui.form.grid.colSpan 'half', 'half'
    @ui.table.width '14ch'
    price

    @ui.form.grid.colSpan 'half', 'half'
    costPrice

    @ui.form.hidden
    currency_code

    @ui.form.grid.colSpan 'half', 'half'
    @ui.table.width '13ch'
    stockKg

    @meta.default 'true'
    @ui.form.component 'switch'
    active

    @ui.form.hidden
    modifiedAt
}

annotate Order {
    @ui.form.hidden
    @ui.table.type 'text'
    @ui.table.width '9ch'
    ID

    @ui.form.hidden
    @ui.table.component 'status'
    @ui.table.width '13ch'
    status_code

    @ui.form.grid.colSpan 'half'
    @ui.table.width '21ch'
    country_code

    @ui.form.grid.colSpan 'half'
    @ui.table.width '25ch'
    @ui.table.fill
    cafe_ID

    @ui.form.grid.colSpan 'half'
    city

    @ui.form.grid.colSpan 'half'
    @ui.table.width '13ch'
    deliveryDate

    @ui.form.hidden
    @ui.table.width '13ch'
    orderDate

    @ui.form.hidden
    @ui.table.width '14ch'
    total

    @ui.form.hidden
    countryName

    @ui.form.hidden
    cafeName

    @ui.form.hidden
    orderMonth

    @ui.form.hidden
    statusName

    @ui.form.hidden
    currency_code

    @ui.form.hidden
    modifiedAt
}

annotate OrderItem {
    @ui.form.hidden
    ID

    @ui.form.hidden
    order_ID

    @ui.table.type 'text'
    @ui.table.width '16ch'
    @ui.table.fill
    coffee_ID

    @ui.form.component 'quantity'
    @ui.form.grid.colSpan 'half', 'half'
    @ui.table.width '15ch'
    quantityKg

    @ui.form.grid.colSpan 'half', 'half'
    @ui.table.width '15ch'
    unitPrice

    @ui.form.hidden
    @ui.table.width '11ch'
    amount

    @ui.form.hidden
    coffeeName

    @ui.form.hidden
    currency_code

    @ui.form.hidden
    modifiedAt
}

annotate Cafe {
    @ui.form.hidden
    @ui.table.type 'text'
    @ui.table.width '25ch'
    @ui.table.fill
    ID

    @ui.form.grid.colSpan 'half', 'half'
    @ui.table.width '21ch'
    country_code

    @ui.form.grid.colSpan 'half', 'half'
    @ui.table.width '14ch'
    city

    @ui.table.width '36ch'
    email

    @ui.form.hidden
    countryName

    @ui.form.hidden
    modifiedAt
}
