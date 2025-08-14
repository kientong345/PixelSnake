
const MAX_LATITUDE = 24;
const MAX_LONGITUDE = 49;

const UPWARD = 1;
const DOWNWARD = 2;
const LEFTWARD = 3;
const RIGHTWARD = 4;

function Snake(head_pos) {
    this.segments = [head_pos];
    this.direction = RIGHTWARD;
    this.passed_tiles = [];
    this.incoming_tiles = [];
    this.turning_guard = false; // only allow one turn per step
    
    this.turn_left = function() {
        if (this.turning_guard) {
            return;
        }
        switch (this.direction) {
        case UPWARD:
            this.direction = LEFTWARD;
            break;
        case DOWNWARD:
            this.direction = RIGHTWARD;
            break;
        case LEFTWARD:
            this.direction = DOWNWARD;
            break;
        case RIGHTWARD:
            this.direction = UPWARD;
            break;
        default:
            break;
        }
        this.turning_guard = true;
    };
    this.turn_right = function() {
        if (this.turning_guard) {
            return;
        }
        switch (this.direction) {
        case UPWARD:
            this.direction = RIGHTWARD;
            break;
        case DOWNWARD:
            this.direction = LEFTWARD;
            break;
        case LEFTWARD:
            this.direction = UPWARD;
            break;
        case RIGHTWARD:
            this.direction = DOWNWARD;
            break;
        default:
            break;
        }
        this.turning_guard = true;
    };
    this.next_step = function() {
        let new_head_pos = {};
        let cur_head_pos = this.segments[0];
        switch (this.direction) {
        case UPWARD:
            new_head_pos.latitude = cur_head_pos.latitude-1 >= 0 ?
                                    cur_head_pos.latitude-1 : MAX_LATITUDE;
            new_head_pos.longitude = cur_head_pos.longitude;
            break;
        case DOWNWARD:
            new_head_pos.latitude = cur_head_pos.latitude+1 <= MAX_LATITUDE ?
                                    cur_head_pos.latitude+1 : 0;
            new_head_pos.longitude = cur_head_pos.longitude;
            break;
        case LEFTWARD:
            new_head_pos.latitude = cur_head_pos.latitude;
            new_head_pos.longitude = cur_head_pos.longitude-1 >= 0 ?
                                     cur_head_pos.longitude-1 : MAX_LONGITUDE;
            break;
        case RIGHTWARD:
            new_head_pos.latitude = cur_head_pos.latitude;
            new_head_pos.longitude = cur_head_pos.longitude+1 <= MAX_LONGITUDE ?
                                     cur_head_pos.longitude+1 : 0;
            break;
        default:
            break;
        }

        this.passed_tiles.push(this.segments[this.segments.length-1]);  
        this.segments.unshift(new_head_pos);
        this.segments.pop();
        this.incoming_tiles.push(this.segments[0]);
        this.turning_guard = false;
    };
    this.grow = function() {
        let new_tail_pos = this.passed_tiles[this.passed_tiles.length-1];
        this.segments.push(new_tail_pos);
        this.passed_tiles.pop();
    };
    this.head_pos = () => this.segments[0];
    this.get_segments = () => this.segments;
    this.get_passed_tiles = () => {
        let passed_tiles = [...this.passed_tiles];
        this.passed_tiles.length = 0;
        return passed_tiles;
    };
    this.get_incoming_tiles = () => {
        let incoming_tiles = [...this.incoming_tiles];
        this.incoming_tiles.length = 0;
        return incoming_tiles;
    };
}

let snake = {};
let food = {};
let score = 0;

start_game();

const my_interval = setInterval(() => {
    snake.next_step();
    console.log(snake.head_pos());
    if (is_crashed(snake)) {
        let play_again = confirm(`YOU LOSE! YOUR SCORE: ${score}. TRY AGAIN?`);
        if (play_again) {
            clean_field();
            start_game();
            return;
        }
    }
    if (same_position(snake.head_pos(), food)) {
        snake.grow();
        food = generate_snake_food(snake.get_segments());
        print_snake_food(food);
        score++;
        document.getElementById('score').textContent = score;
    }
    update_snake(snake);
}, 30);

function print_snake(snake) {
    snake.get_segments().forEach((pos) => {
        document.querySelector(`[data-row="${pos.latitude}"][data-col="${pos.longitude}"]`)
                .style.backgroundColor = 'black';
    });
}

function update_snake(snake) {
    snake.get_passed_tiles().forEach((pos) => {
        document.querySelector(`[data-row="${pos.latitude}"][data-col="${pos.longitude}"]`)
                .style.backgroundColor = 'white';
    });
    snake.passed_tiles.length = 0;
    snake.get_incoming_tiles().forEach((pos) => {
        document.querySelector(`[data-row="${pos.latitude}"][data-col="${pos.longitude}"]`)
                .style.backgroundColor = 'black';
    });
    snake.incoming_tiles.length = 0;
}

function key_listening() {
    document.addEventListener('keydown', (event) => {
        switch (event.key) {
        case 'ArrowUp':
            if (snake.direction === LEFTWARD) {
                snake.turn_right();
            } else if (snake.direction === RIGHTWARD) {
                snake.turn_left();
            }
            break;
        case 'ArrowDown':
            if (snake.direction === LEFTWARD) {
                snake.turn_left();
            } else if (snake.direction === RIGHTWARD) {
                snake.turn_right();
            }
            break;
        case 'ArrowLeft':
            if (snake.direction === UPWARD) {
                snake.turn_left();
            } else if (snake.direction === DOWNWARD) {
                snake.turn_right();
            }
            break;
        case 'ArrowRight':
            if (snake.direction === UPWARD) {
                snake.turn_right();
            } else if (snake.direction === DOWNWARD) {
                snake.turn_left();
            }
            break;
        default:
            break;
        }
    });
}

function generate_snake_food(snake_segments) {
    let food_pos = {};
    while (true) {
        food_pos.latitude = Math.floor(Math.random() * (MAX_LATITUDE - 0 + 1)) + 0;
        food_pos.longitude = Math.floor(Math.random() * (MAX_LONGITUDE - 0 + 1)) + 0;
        if (!snake_segments.some(segment =>
            segment.latitude === food_pos.latitude && segment.longitude === food_pos.longitude)) {
            break;
        }
    }
    return food_pos;
}

function print_snake_food(food_pos) {
    document.querySelector(`[data-row="${food_pos.latitude}"][data-col="${food_pos.longitude}"]`)
            .style.backgroundColor = 'red';
}

function same_position(lhs, rhs) {
    return lhs.latitude === rhs.latitude && lhs.longitude === rhs.longitude;
}

function is_crashed(snake) {
    let body_segments = [...snake.get_segments()];
    body_segments.shift();
    if (body_segments.some(segment =>
        segment.latitude === snake.head_pos().latitude && segment.longitude === snake.head_pos().longitude)) {
        return true;
    } else {
        return false;
    }
}

function clean_field() {
    food = {};
    snake = {};
    score = 0;
    for (let row = 0; row < MAX_LATITUDE; row++) {
        for (let col = 0; col < MAX_LONGITUDE; col++) {
            document.querySelector(`[data-row="${row}"][data-col="${col}"]`)
                    .style.backgroundColor = 'white';
        }
    }
}

function start_game() {
    snake = new Snake({latitude: 10, longitude: 10});
    snake.segments = [
        {latitude: 10, longitude: 10},
        {latitude: 9, longitude: 10},
        {latitude: 8, longitude: 10},
        {latitude: 7, longitude: 10},
        {latitude: 6, longitude: 10},
        {latitude: 5, longitude: 10},
    ];

    print_snake(snake);
    key_listening();
    food = generate_snake_food(snake.get_segments());
    print_snake_food(food);
    score = 0;
    document.getElementById('score').textContent = score;
}
