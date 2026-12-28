// The app's UI hints over the generated types: column widths, the column that fills a wide table, the form grid,
// hidden fields, custom cells and custom form fields (components/forms/, registered in RecordForm.vue).
// The blocks change the generated types in place; src/server/space.ts imports this file before the types are used.
// A new record's form starts at the service's defaults (roast 3, on sale), which the generator writes as @meta.default.
// A required number without a default (a price, a quantity) starts empty, and the form asks for it.
// https://odata.atscript.dev/guide/generating-models#enrich-the-generated-types
import { Cafe, Coffee, CoffeeRepriceParams, Order, OrderItem } from '../generated/roastery'

// `export annotate` also exports Coffee from this file: coffee-row.as imports it from here, so CoffeeRow gets these
// hints in every build that includes it. https://atscript.dev/packages/typescript/ad-hoc-annotations#export-rules
export annotate Coffee {
    @ui.form.hidden
    @ui.table.type 'text'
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

    @ui.form.component 'roast-scale'
    @ui.table.component 'roast'
    @ui.table.type 'text'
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

    @ui.form.component 'switch'
    active

    @ui.form.hidden
    modifiedAt
}

// The Reprice action's dialog
annotate CoffeeRepriceParams {
    @expect.message 'Enter a change in percent'
    percent
}

// Its totals (the Sales page): @db.column.dimension marks what orders are grouped by, @db.column.measure what is added
// up. https://ui.atscript.dev/tables/totals#marks
annotate Order {
    @ui.form.hidden
    @ui.table.type 'text'
    @ui.table.width '9ch'
    ID

    @ui.form.hidden
    @ui.table.component 'status'
    @ui.table.width '13ch'
    @db.column.dimension
    status_code

    // First in the form, as picking it fills the country and the city. Set on create only (Core.Immutable in the
    // $metadata, @db.writable.create in the generated type): the edit form shows the café read-only and never sends it,
    // and the server drops it from an update. https://odata.atscript.dev/guide/what-is-generated#the-as-file
    @ui.form.order 1
    @ui.table.width '25ch'
    @ui.table.fill
    @db.column.dimension
    cafe_ID

    @ui.form.order 2
    @ui.form.grid.colSpan 'half'
    @ui.table.width '21ch'
    @db.column.dimension
    country_code

    @ui.form.order 3
    @ui.form.grid.colSpan 'half'
    city

    @ui.form.grid.colSpan 'half'
    @ui.table.width '13ch'
    deliveryDate

    @ui.form.hidden
    @ui.table.width '15ch'
    @db.column.dimension
    orderDate

    @ui.form.hidden
    @ui.table.width '14ch'
    @db.column.measure
    total

    @ui.form.hidden
    countryName

    @ui.form.hidden
    cafeName

    @ui.form.hidden
    @db.column.dimension
    orderMonth

    // Beside status_code: the Overview groups its orders by both
    @ui.form.hidden
    @db.column.dimension
    statusName

    @ui.form.hidden
    @db.column.dimension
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
